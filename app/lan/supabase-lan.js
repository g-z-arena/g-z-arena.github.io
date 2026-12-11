/* GZ Arena — بديل Supabase Realtime في وضع الشبكة المحلية: broadcast بس، عن طريق سيرفر الهوست (relay). */
import {send, onMessage, onOpen, isUp} from './lan-core.js';

const chans = new Map(); /* الاسم → قايمة قنوات */
onMessage((from, m) => {
  if (!m || !m.b) return;
  (chans.get(m.b) || []).forEach(ch => { const l = ch._l[m.e]; if (l) l.forEach(f => { try { f({type: 'broadcast', event: m.e, payload: m.p}) } catch (e) { console.error(e) } }) });
});

class Channel {
  constructor(name, opts) { this.name = name; this._l = {}; this._self = !!(opts && opts.config && opts.config.broadcast && opts.config.broadcast.self) }
  on(type, filter, cb) { if (type === 'broadcast' && filter && filter.event) (this._l[filter.event] ||= []).push(cb); return this }
  subscribe(cb) {
    const arr = chans.get(this.name) || []; arr.push(this); chans.set(this.name, arr);
    const ok = () => { try { cb && cb('SUBSCRIBED') } catch (e) { console.error(e) } };
    if (isUp()) setTimeout(ok, 0); else { let done = false; onOpen(() => { if (!done) { done = true; ok() } }) }
    return this;
  }
  send({type, event, payload}) {
    if (type !== 'broadcast') return Promise.resolve('ok');
    send('*', {b: this.name, e: event, p: payload});
    if (this._self) (this._l[event] || []).forEach(f => f({type, event, payload}));
    return Promise.resolve('ok');
  }
  unsubscribe() { const a = (chans.get(this.name) || []).filter(c => c !== this); a.length ? chans.set(this.name, a) : chans.delete(this.name); return Promise.resolve('ok') }
}
export function createClient() {
  return {
    channel: (name, opts) => new Channel(name, opts),
    removeChannel: ch => ch.unsubscribe(),
    removeAllChannels: () => { chans.clear(); return Promise.resolve([]) },
  };
}

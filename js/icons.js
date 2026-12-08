/* أيقونات SVG مرسومة في الكود — بدل خط Google Material (مفيش اعتماد على تحميل خارجي).
   أي <span class="ms">اسم</span> بيتحوّل تلقائي لـ SVG بنفس اللون (currentColor). الأسماء غير المعروفة بتفضل زي ما هي. */
(function(){
var F='fill="currentColor"';
var I={
volume_up:'<path d="M4 9v6h4l5 4V5L8 9H4z" '+F+'/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>',
volume_off:'<path d="M4 9v6h4l5 4V5L8 9H4z" '+F+'/><path d="M17 9l5 6M22 9l-5 6"/>',
link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
content_copy:'<rect x="9" y="9" width="11" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h9"/>',
send:'<path d="M3 11l18-8-8 18-2-8-8-2zM11 13l10-10"/>',
chat:'<path d="M4 5h16v11H9l-5 4V5z"/>',
lightbulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>',
sports_esports:'<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7.5 10v4M5.5 12h4"/><circle cx="15.5" cy="11" r="1" '+F+'/><circle cx="18" cy="13.5" r="1" '+F+'/>',
joystick:'<circle cx="12" cy="6" r="3" '+F+'/><path d="M12 9v6M5 20h14v-3a2 2 0 00-2-2H7a2 2 0 00-2 2v3z"/>',
rocket_launch:'<path d="M12 2c3 2 5 6 5 10l-2 3H9l-2-3c0-4 2-8 5-10z"/><circle cx="12" cy="9" r="1.5"/><path d="M9 15l-3 4 4-1M15 15l3 4-4-1M12 17v4"/>',
local_fire_department:'<path d="M12 2c.3 3.2 5.5 5.2 5.5 11a5.5 5.5 0 01-11 0c0-2.6 1.3-4.2 2.6-5.7.2 1.8 1 2.8 2.1 3.1C10.8 7.8 11.3 4.6 12 2z" '+F+'/>',
bolt:'<path d="M13 2L5 14h6l-1 8 8-12h-6l1-8z" '+F+'/>',
emoji_events:'<path d="M7 3h10v6a5 5 0 01-10 0V3zM7 5H3v2a4 4 0 004 4M17 5h4v2a4 4 0 01-4 4M12 14v4M8 21h8M9 18h6"/>',
adjust:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" '+F+'/>',
diamond:'<path d="M6 3h12l4 6-10 12L2 9l4-6zM2 9h20M9 3l3 6 3-6M12 21L9 9M12 21l3-12"/>',
shield:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3z"/>',
star:'<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.7 21l1.5-7L2 9.3l7-.8L12 2z" '+F+'/>',
favorite:'<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z" '+F+'/>',
music_note:'<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5" '+F+'/><circle cx="17.5" cy="16" r="2.5" '+F+'/>',
cake:'<path d="M4 21h16v-8H4v8zM4 16c3 2 5-2 8 0s5 2 8 0M12 13V9M12 4c1 1.5 1 2.5 0 3-1-.5-1-1.5 0-3z"/>',
pets:'<circle cx="7" cy="9" r="2" '+F+'/><circle cx="12" cy="6" r="2" '+F+'/><circle cx="17" cy="9" r="2" '+F+'/><path d="M12 11c3 0 6 3 6 6 0 2-2 3-3.5 2.5S13 18 12 18s-1.5 1.5-2.5 1.5S6 19 6 17c0-3 3-6 6-6z" '+F+'/>',
flight:'<path d="M21 15l-8-4V5a1.5 1.5 0 00-3 0v6l-8 4v2l8-2v4l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-4l8 2v-2z" '+F+'/>',
anchor:'<circle cx="12" cy="5" r="2"/><path d="M12 7v14M7 11h10M4 14c0 4 3.5 7 8 7s8-3 8-7"/>',
key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',
umbrella:'<path d="M3 12a9 9 0 0118 0H3zM12 12v7a2 2 0 004 0"/>',
headphones:'<path d="M4 15v-3a8 8 0 0116 0v3"/><rect x="3" y="14" width="4" height="7" rx="1.5" '+F+'/><rect x="17" y="14" width="4" height="7" rx="1.5" '+F+'/>',
thumb_up:'<path d="M7 11v10H3V11h4zM7 11l4-8c1.5 0 2.5 1 2.5 2.5V9h6a2 2 0 012 2.3l-1.2 7A2 2 0 0118.3 20H7"/>',
sentiment_very_satisfied:'<circle cx="12" cy="12" r="9"/><path d="M7.5 13h9a4.5 4.5 0 01-9 0z" '+F+'/><path d="M8.5 9.5h.01M15.5 9.5h.01" stroke-width="3"/>',
sentiment_sad:'<circle cx="12" cy="12" r="9"/><path d="M8 17c1-1.7 2.4-2.5 4-2.5s3 .8 4 2.5"/><path d="M8.5 9.5h.01M15.5 9.5h.01" stroke-width="3"/>',
celebration:'<path d="M3 21l5-14 9 9-14 5z"/><path d="M14 4v2M19 9h2M17 5l1.5-1.5M20 14l1.5 1M10 3l.5 1.5"/>',
content_cut:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.5L20 18M8.5 16.5L20 6"/>',
skip_next:'<path d="M5 5l10 7-10 7V5z" '+F+'/><path d="M19 5v14"/>',
more_time:'<circle cx="11" cy="13" r="8"/><path d="M11 8v5l3 2M19 2v6M16 5h6"/>',
keyboard_arrow_up:'<path d="M5 15l7-7 7 7" stroke-width="2.6"/>',
keyboard_arrow_down:'<path d="M5 9l7 7 7-7" stroke-width="2.6"/>',
keyboard_arrow_left:'<path d="M15 5l-7 7 7 7" stroke-width="2.6"/>',
keyboard_arrow_right:'<path d="M9 5l7 7-7 7" stroke-width="2.6"/>',
home:'<path d="M3 11l9-8 9 8M5 9.5V20h5v-6h4v6h5V9.5"/>',
event:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.4" '+F+'/>',
shopping_bag:'<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/>',
person:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
login:'<path d="M14 4h5a1 1 0 011 1v14a1 1 0 01-1 1h-5M10 8l-4 4 4 4M6 12h11"/>',
ps_pad:'<path d="M7.6 5.8C5.2 5.8 3.7 7.8 3.1 11l-1.4 6.2c-.3 1.6.8 2.9 2.3 2.9 1 0 1.8-.6 2.4-1.6l1.2-1.8h8.8l1.2 1.8c.6 1 1.4 1.6 2.4 1.6 1.5 0 2.6-1.3 2.3-2.9L20.9 11c-.6-3.2-2.1-5.2-4.5-5.2H7.6z"/><path d="M7.4 8.9v3.8M5.5 10.8h3.8"/><circle cx="16.6" cy="9.1" r=".75" '+F+'/><circle cx="18.4" cy="10.9" r=".75" '+F+'/><circle cx="16.6" cy="12.7" r=".75" '+F+'/><circle cx="14.8" cy="10.9" r=".75" '+F+'/><circle cx="9.9" cy="15.2" r="1.35"/><circle cx="14.1" cy="15.2" r="1.35"/>',
refresh:'<path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/>',
cloud_off:'<path d="M3 3l18 18M7.5 18h9a4 4 0 001.2-7.8A6 6 0 009.5 7.3M5 10.2A4.5 4.5 0 007.5 18"/>',
arrow_back:'<path d="M19 12H5M11 5l-7 7 7 7"/>',
settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
visibility:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'};
window.GZI=I;
var st=document.createElement('style');st.textContent='.ms[data-i]{width:1em;height:1em;vertical-align:-.2em;overflow:hidden}.ms[data-i] svg{display:block;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}';document.head.appendChild(st);
function conv(root){var l=(root.querySelectorAll?root:document).querySelectorAll('.ms:not([data-i])');for(var i=0;i<l.length;i++){var e=l[i],n=(e.textContent||'').trim();if(I[n]){e.setAttribute('data-i',n);e.setAttribute('aria-hidden','true');e.innerHTML='<svg viewBox="0 0 24 24">'+I[n]+'</svg>'}}}
var q=0;function sch(){if(q)return;q=requestAnimationFrame(function(){q=0;conv(document)})}
new MutationObserver(sch).observe(document.documentElement,{childList:true,subtree:true});conv(document);
})();

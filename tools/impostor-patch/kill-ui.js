/* زرار القتل: بيتحدّث كل فريم (مش كل 250ms) ومبيتعملوش disabled — الضغطة دايمًا بتوصل والفحص بيتم لحظة الضغط */
const killCd=st=>Math.max(0,cf(st).kcd-(NOW()-Math.max((st.lk&&st.lk[me()])||0,st.v+BRIEF-cf(st).kcd+10000)));
function killUI(r,st,inPlay,meDead){const b=document.getElementById('imkill');if(!b)return;
  const on=inPlay&&isImp(st,me())&&!meDead;if(b.hidden===on)b.hidden=!on;if(!on)return;
  const cd=killCd(st),ready=cd<=0&&!!nearestVictim(r,st),txt=cd>0?'🔪 '+Math.ceil(cd/1000):'🔪 اقتل';
  if(b.dataset.t!==txt){b.dataset.t=txt;b.textContent=txt}
  b.classList.toggle('ready',ready);b.classList.toggle('cool',cd>0)}

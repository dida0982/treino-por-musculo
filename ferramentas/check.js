global.window={};global.matchMedia=()=>({matches:false});
require('/home/claude/build/app/fig.js');require('/home/claude/build/app/poses.js');
const {resolve,lerp,normalize,nrm}=window.Fig;let bad=0;
for(const [id,ex0] of Object.entries(window.POSES)){ if(ex0.view&&ex0.view!=='side') continue;
 const ex=normalize(ex0);const errs=new Set();
 for(let i=0;i<=40;i++){const k=i/40;const b=resolve(Object.assign({view:ex.view},lerp(ex.a,ex.b,k)));
  for(const [n,a] of [['braço',b.arm],['braço2',b.arm2]]){const r=nrm(a.fa-a.ua);if(r<-3||r>162)errs.add(`${n} cotovelo ${r.toFixed(0)}° k=${k}`);
    const w=nrm(a.hd-a.fa);if(w<-88||w>88)errs.add(`${n} punho ${w.toFixed(0)}° k=${k}`);
    let sh=(((a.ua-(b.t+180))%360)+360)%360; if(sh>200)sh-=360; if(sh<-70)errs.add(`${n} ombro extensão ${sh.toFixed(0)}° k=${k}`); }
  for(const [n,l] of [['perna',b.leg],['perna2',b.leg2]]){const r=nrm(l.sh-l.th);if(r>3||r<-162)errs.add(`${n} joelho ${r.toFixed(0)}° k=${k}`);
   const hp=nrm(l.th-(b.t+180)); if(hp<-45||hp>150)errs.add(`${n} quadril ${hp.toFixed(0)}° k=${k}`);}
 }
 if(errs.size){bad++;console.log(id,[...errs].slice(0,3).join(' | '));}
}
console.log('com problema:',bad);

/* SF6 現代操作 · 三板斧火柴人動畫
   每張三板斧卡片上方一個 canvas，示範招式動作；出招那一刻，下面的按法同步亮起來。 */
(()=>{
const W=320, H=180, G=150, PX=95, OX=215, TAU=Math.PI*2, PI=Math.PI;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,u)=>a+(b-a)*u;
const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
const ph=(t,a,b)=>clamp((t-a)/(b-a));
const OC='#8b919b';
let SPEED=1;

/* ---------------- 骨架與姿勢 ----------------
   角度從「正下方」算起，正值往角色面向的方向轉：0=朝下、π/2=朝前、π=朝上 */
const LEN={th:15,sh:15,ua:12,fa:12,tor:24,hd:7};
const BASE={x:0,y:0,lean:.12,rot:0,aF:[.75,1.55],aB:[.35,1.85],lF:[.38,-.12],lB:[-.32,-.06],alpha:1,hipH:null,arm:1,glow:0};
const POSE={
  idle:{},
  crouch:{lean:.35,aF:[1.3,1.4],aB:[.9,1.7],lF:[1.25,-1.75],lB:[.55,-1.9]},
  cblock:{lean:.3,aF:[1.45,1.6],aB:[1.2,1.8],lF:[1.25,-1.75],lB:[.55,-1.9]},
  block:{lean:-.08,aF:[1.15,1.95],aB:[1.0,2.05]},
  punch:{lean:.22,aF:[1.62,0],aB:[.2,1.9],lF:[.5,-.1],lB:[-.45,0]},
  heavy:{lean:.35,aF:[1.58,0],aB:[-.4,1.5],lF:[.62,-.2],lB:[-.55,0]},
  fire0:{lean:-.05,aF:[-.5,1.0],aB:[-.6,1.1],lF:[.45,-.1],lB:[-.4,0]},
  fire1:{lean:.28,aF:[1.6,.05],aB:[1.5,.12],lF:[.55,-.1],lB:[-.5,0]},
  upc0:{lean:.25,aF:[.4,1.2],aB:[.3,1.6],lF:[1.0,-1.4],lB:[.4,-1.6]},
  upc1:{y:38,lean:.05,aF:[2.95,.05],aB:[.3,1.3],lF:[.95,-1.6],lB:[.1,-.4]},
  low:{lean:-.15,aF:[1.0,1.3],aB:[.6,1.6],lF:[1.5,0],lB:[.65,-1.95]},
  stkick:{lean:-.3,aF:[.9,1.4],aB:[-.2,1.6],lF:[1.55,0],lB:[-.15,0]},
  hikick:{lean:-.45,aF:[.8,1.4],aB:[-.3,1.6],lF:[2.0,0],lB:[-.1,0]},
  jump:{lean:.1,aF:[1.2,1.3],aB:[.8,1.6],lF:[1.5,-2.3],lB:[1.0,-2.1]},
  jkick:{lean:.15,aF:[1.9,.6],aB:[1.0,1.4],lF:[.95,0],lB:[.5,-1.9]},
  rise:{y:36,lean:-.35,aF:[.6,1.0],aB:[-.4,1.2],lF:[2.7,-.1],lB:[.4,-1.5]},
  spin:{y:28,lean:0,aF:[1.0,1.3],aB:[.6,1.5],lF:[1.57,0],lB:[-1.57,0]},
  cpunch:{lean:.1,aF:[2.55,.05],aB:[.6,1.6],lF:[1.25,-1.75],lB:[.55,-1.9]},
  lpunch:{lean:.15,aF:[2.25,0],aB:[.3,1.8],arm:2.4},
  grab:{lean:.3,aF:[1.45,.25],aB:[1.3,.4],lF:[.5,-.1],lB:[-.45,0]},
  lift:{lean:-.2,aF:[2.7,.2],aB:[2.5,.3],lF:[.45,-.1],lB:[-.4,0]},
  airgrab:{y:34,lean:.1,aF:[2.5,.3],aB:[2.3,.4],lF:[.9,-1.6],lB:[.2,-.5]},
  hit:{lean:-.45,aF:[.2,.5],aB:[-.6,.4],lF:[.3,-.1],lB:[-.35,-.05]},
  down:{rot:-1.57,hipH:5,lean:0,aF:[.3,.2],aB:[-.3,.2],lF:[.2,0],lB:[-.1,0]},
  dash:{lean:.55,aF:[.9,1.3],aB:[-.6,1.4],lF:[.9,-.6],lB:[-.7,-.4]},
  run1:{lean:.6,aF:[1.2,1.2],aB:[-.9,1.2],lF:[1.1,-1.2],lB:[-.6,-.6]},
  run2:{lean:.6,aF:[-.6,1.3],aB:[1.0,1.3],lF:[-.4,-.9],lB:[1.0,-1.0]},
  slide:{hipH:7,lean:-1.0,aF:[-.3,.4],aB:[-.8,.4],lF:[1.57,0],lB:[1.3,-1.6]},
  drink:{lean:-.15,aF:[2.3,2.5],aB:[.3,1.8]},
  stance:{lean:.2,aF:[1.75,1.25],aB:[1.4,1.5],lF:[.6,-.4],lB:[-.5,-.1]},
  hbutt:{lean:1.0,aF:[-.3,.6],aB:[-.5,.6],lF:[.5,-.2],lB:[-.65,0]},
  fly:{rot:1.57,hipH:30,lean:0,aF:[-.2,0],aB:[-.4,0],lF:[-.1,0],lB:[-.2,0]},
  over:{lean:-.1,aF:[2.6,.2],aB:[2.4,.3],lF:[.4,-.1],lB:[-.35,0]},
  smash:{lean:.55,aF:[1.15,0],aB:[1.0,.2],lF:[.55,-.1],lB:[-.5,0]},
  place:{lean:.45,aF:[.9,.3],aB:[.4,1.5],lF:[1.25,-1.75],lB:[.55,-1.9]}
};
const P=(name,over)=>Object.assign({},BASE,POSE[name]||{},over||{});
const legExt=l=>LEN.th*Math.cos(l[0])+LEN.sh*Math.cos(l[0]+l[1]);
const autoHip=p=>Math.max(legExt(p.lF),legExt(p.lB));
function mix(a,b,u){
  const r={};
  for(const k in BASE){
    const va=a[k], vb=b[k];
    if(Array.isArray(va)) r[k]=[lerp(va[0],vb[0],u),lerp(va[1],vb[1],u)];
    else if(k==='hipH') r[k]=(va==null&&vb==null)?null:lerp(va??autoHip(a),vb??autoHip(b),u);
    else if(typeof va==='number') r[k]=lerp(va,vb,u);
    else r[k]=u<.5?va:vb;
  }
  r.glowCol=b.glowCol||a.glowCol; return r;
}
/* 關鍵影格：[[時間, 姿勢], ...] */
function K(t,fr){
  if(t<=fr[0][0]) return fr[0][1];
  for(let i=1;i<fr.length;i++) if(t<=fr[i][0]) return mix(fr[i-1][1],fr[i][1],ease(ph(t,fr[i-1][0],fr[i][0])));
  return fr[fr.length-1][1];
}

/* ---------------- 繪圖 ---------------- */
function fig(c,p,col,face){
  const hh=p.hipH??autoHip(p), hx=p.x, hy=G-p.y-hh;
  const d=(a,l)=>[Math.sin(a)*face*l, Math.cos(a)*l];
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
  const hip=[0,0], ta=PI-p.lean;
  const neck=d(ta,LEN.tor), head=d(ta,LEN.tor+LEN.hd+2);
  const kF=d(p.lF[0],LEN.th), fF=add(kF,d(p.lF[0]+p.lF[1],LEN.sh));
  const kB=d(p.lB[0],LEN.th), fB=add(kB,d(p.lB[0]+p.lB[1],LEN.sh));
  const eF=add(neck,d(p.aF[0],LEN.ua*p.arm)), hF=add(eF,d(p.aF[0]+p.aF[1],LEN.fa*p.arm));
  const eB=add(neck,d(p.aB[0],LEN.ua)), hB=add(eB,d(p.aB[0]+p.aB[1],LEN.fa));
  const r=p.rot*face, cr=Math.cos(r), sr=Math.sin(r);
  const T=q=>[hx+q[0]*cr-q[1]*sr, hy+q[0]*sr+q[1]*cr];
  c.save(); c.lineCap='round'; c.lineJoin='round'; c.strokeStyle=col; c.fillStyle=col; c.lineWidth=4.5;
  if(p.glow>0){c.shadowColor=p.glowCol||'#fff'; c.shadowBlur=16*p.glow;}
  const line=(...q)=>{c.beginPath(); q.map(T).forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1])); c.stroke();};
  c.globalAlpha=p.alpha*.5; line(hip,kB,fB); line(neck,eB,hB);
  c.globalAlpha=p.alpha; line(hip,neck); line(hip,kF,fF); line(neck,eF,hF);
  const hd=T(head); c.beginPath(); c.arc(hd[0],hd[1],LEN.hd,0,TAU); c.fill();
  c.restore();
  return {hand:T(hF), foot:T(fF), head:hd, hip:[hx,hy]};
}
function ground(c){
  const g=c.createLinearGradient(0,G,0,H); g.addColorStop(0,'#2a241d'); g.addColorStop(1,'#14110e');
  c.fillStyle=g; c.fillRect(0,G,W,H-G);
  c.strokeStyle='rgba(201,162,74,.45)'; c.lineWidth=1; c.beginPath(); c.moveTo(0,G+.5); c.lineTo(W,G+.5); c.stroke();
}
function glowBall(c,x,y,r,col){
  c.save(); c.shadowColor=col; c.shadowBlur=18; c.fillStyle=col; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill();
  c.fillStyle='#fff'; c.globalAlpha=.8; c.beginPath(); c.arc(x,y,r*.45,0,TAU); c.fill(); c.restore();
}
function proj(c,x,y,kind,t){
  if(kind==='sonic'||kind==='slash'){
    const col=kind==='sonic'?'#e8ff7a':'#ffab3d';
    c.save(); c.translate(x,y); if(kind==='slash') c.rotate(t*14);
    c.shadowColor=col; c.shadowBlur=14; c.strokeStyle=col; c.lineWidth=5; c.lineCap='round';
    c.beginPath(); c.arc(-6,0,13,-1.1,1.1); c.stroke(); c.restore(); return;
  }
  if(kind==='sand'){ c.save(); c.fillStyle='#e3c27a';
    for(let i=0;i<7;i++){const a=i*0.9+t*8; c.globalAlpha=.85; c.beginPath(); c.arc(x+Math.cos(a)*7,y+Math.sin(a*1.3)*6,3,0,TAU); c.fill();}
    c.restore(); return; }
  if(kind==='purple'){ glowBall(c,x,y+Math.sin(t*9)*4,8,'#b07bff'); return; }
  if(kind==='flame'){ glowBall(c,x,y,9,'#ff8a2a'); return; }
  glowBall(c,x,y,kind==='kiko'?11:9,kind==='kiko'?'#5aa8ff':'#7fd4ff');
}
function spark(c,x,y,u,col='#fff3a0',s=1){
  if(u<=0||u>=1) return;
  c.save(); c.globalAlpha=1-u; c.strokeStyle=col; c.lineWidth=3; c.lineCap='round'; c.shadowColor=col; c.shadowBlur=10;
  for(let i=0;i<8;i++){const a=i*TAU/8+.3, r0=(3+8*u)*s, r1=(9+16*u)*s;
    c.beginPath(); c.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0); c.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1); c.stroke();}
  c.restore();
}
function shield(c,x,y,u,face){
  if(u<=0||u>=1) return;
  c.save(); c.globalAlpha=1-u; c.strokeStyle='#8fd0ff'; c.lineWidth=4; c.shadowColor='#8fd0ff'; c.shadowBlur=12;
  c.beginPath(); c.arc(x,y,16+6*u, face>0?-1:PI-1, face>0?1:PI+1); c.stroke(); c.restore();
}
function txt(c,x,y,s,col='#fff',size=14,a=1,align='center'){
  if(a<=0) return;
  c.save(); c.globalAlpha=clamp(a); c.font=`900 ${size}px "Noto Sans TC","Microsoft JhengHei",sans-serif`;
  c.textAlign=align; c.lineWidth=4; c.strokeStyle='#000'; c.strokeText(s,x,y); c.fillStyle=col; c.fillText(s,x,y); c.restore();
}
function caption(c,s){ if(s) txt(c,10,22,s,'#efe6d2',13,1,'left'); }
function flash(c,u,col='#fff'){ if(u<=0||u>=1) return; c.save(); c.globalAlpha=(1-u)*.55; c.fillStyle=col; c.fillRect(0,0,W,H); c.restore(); }
function dim(c,a){ c.save(); c.globalAlpha=a; c.fillStyle='#000'; c.fillRect(0,0,W,H); c.restore(); }
function meter(c,x,y,v,col,label){
  c.save(); c.fillStyle='rgba(255,255,255,.12)'; c.fillRect(x-20,y,40,6); c.fillStyle=col; c.fillRect(x-20,y,40*clamp(v),6); c.restore();
  if(label) txt(c,x,y-4,label,col,11);
}
function orbs(c,x,y,n,max,col){
  for(let i=0;i<max;i++){ c.save(); c.strokeStyle=col; c.fillStyle=col; c.lineWidth=2; c.shadowColor=col; c.shadowBlur=i<n?10:0;
    c.beginPath(); c.arc(x+(i-(max-1)/2)*14,y,5,0,TAU); i<n?c.fill():c.stroke(); c.restore(); }
}
function ball(c,x,y,r,col,ang){
  c.save(); c.translate(x,y); c.rotate(ang); c.shadowColor=col; c.shadowBlur=12; c.fillStyle=col;
  c.beginPath(); c.arc(0,0,r,0,TAU); c.fill(); c.strokeStyle='rgba(0,0,0,.55)'; c.lineWidth=2.5;
  for(let i=0;i<3;i++){c.beginPath(); c.arc(0,0,r*.65,i*2.1,i*2.1+1.2); c.stroke();}
  c.restore();
}
function swirl(c,x,y,t,col){
  c.save(); c.strokeStyle=col; c.lineWidth=3; c.shadowColor=col; c.shadowBlur=10;
  for(let i=0;i<3;i++){c.globalAlpha=.7; c.beginPath(); c.ellipse(x,y,26,9,0,t*12+i*2.1,t*12+i*2.1+1.6); c.stroke();}
  c.restore();
}
function ghost(c,p,col,face,dx,n=3){ for(let i=1;i<=n;i++) fig(c,Object.assign({},p,{x:p.x-dx*i,alpha:.28/i}),col,face); }
function koPose(t,t0,x0,y0,x1,tDown=9){ // 被打飛 → 倒地 → 起身
  const k=ph(t,t0,t0+.55);
  if(t<t0+.55) return P('hit',{x:lerp(x0,x1,k),y:lerp(y0,0,k)+Math.sin(PI*k)*22,rot:-1.57*k,hipH:lerp(30,5,k)});
  if(t<tDown) return P('down',{x:x1});
  return mix(P('down',{x:x1}),P('idle',{x:x1}),ease(ph(t,tDown,tDown+.35)));
}
const onSeg=(t,a,b=a+.3)=>t>=a-.04&&t<=b;

/* ---------------- 情境模板 ----------------
   每個模板 = {D:秒數, f(c,t,n,s,col) → {cap, seg}}；n 是第幾輪（拿來輪流示範不同分支） */
const TPL={};

TPL.antiair={D:3,f(c,t,n,s,col){
  const hitT=1.0, pre=s.early?.42:.28, pT=hitT-pre;
  const ju=ph(t,.35,1.15), oxh=lerp(OX,PX+48,.81);
  let o;
  if(t<hitT) o=P(ju<.25?'jump':'jkick',{x:lerp(OX,PX+48,ju),y:Math.sin(PI*ju)*72});
  else if(s.move==='airgrab') o=koPose(t,hitT,oxh,40,PX+40,2.45);
  else o=koPose(t,hitT,oxh,40,205,2.45);
  if(s.move==='airgrab'&&t>=hitT&&t<hitT+.35) o=P('hit',{x:PX+38,y:lerp(42,0,ph(t,hitT,hitT+.35)),rot:PI*ph(t,hitT,hitT+.35)});
  const M={uppercut:['upc0','upc1',{x:PX+10}],flashkick:['crouch','rise',{y:44}],risekick:['upc0','rise',{}],spinkick:['upc0','spin',{x:PX+8}],
           crouchpunch:['crouch','cpunch',{}],longpunch:['idle','lpunch',{}],airgrab:['upc0','airgrab',{}],vroll:['crouch','crouch',{}]}[s.move];
  const start=s.charge?P('cblock',{x:PX}):P('idle',{x:PX});
  let p=K(t,[[pT-.02,start],[pT+.08,P(M[0],{x:PX})],[hitT,P(M[1],Object.assign({x:PX},M[2]))],[hitT+.22,P(M[1],Object.assign({x:PX},M[2]))],[hitT+.6,P('idle',{x:PX+(M[2].x?8:0)})]]);
  if(s.move==='flashkick'){ const u=ph(t,pT+.05,hitT+.3); p.rot=-TAU*ease(u); }
  ground(c);
  if(s.charge&&t<pT+.1){ meter(c,PX,72,ph(t,0,pT-.1),'#9fe870','蓄 ↓'); }
  if(s.move==='vroll'&&t>pT&&t<hitT+.55){ const u=ph(t,pT,hitT), v=ph(t,hitT,hitT+.55);
    ball(c,PX+10,G-16-Math.sin(PI*Math.min(1,u*.5+v*.5))*55,15,col,t*20); }
  else fig(c,p,col,1);
  if(s.move==='spinkick'&&t>pT+.05&&t<hitT+.3) swirl(c,p.x,G-p.y-30,t,col);
  fig(c,o,OC,-1);
  if(s.od) flash(c,ph(t,pT,pT+.25));
  if(s.od&&t>pT&&t<pT+.6) txt(c,PX,52,'OD 無敵','#fff',13);
  spark(c,oxh-8,G-40-40,ph(t,hitT,hitT+.3));
  if(s.move==='airgrab') spark(c,PX+40,G-6,ph(t,hitT+.35,hitT+.7),'#ffd27a',1.3);
  return {cap:t<pT?'對手跳過來…':(s.cap||'按這招打下來！'), seg:onSeg(t,pT)?0:-1};
}};

TPL.fireball={D:3,f(c,t,n,s,col){
  const rel=.5, spd=130, x0=PX+38, tx=s.then==='jump'?OX+40:OX-18;
  const arr=rel+(tx-x0)/spd;
  const p=K(t,[[.15,P('idle',{x:PX})],[.35,P('fire0',{x:PX})],[.5,P('fire1',{x:PX})],[.95,P('fire1',{x:PX})],[1.2,P('idle',{x:PX})]]);
  let o;
  if(s.then==='jump'){ const u=ph(t,.95,1.75); o=P(u>0&&u<1?'jump':'idle',{x:lerp(OX,OX-40,u),y:Math.sin(PI*u)*62}); }
  else o=K(t,[[arr-.25,P('idle',{x:OX})],[arr-.1,P('block',{x:OX})],[arr+.35,P('block',{x:OX+6})],[arr+.7,P('idle',{x:OX+6})]]);
  ground(c); fig(c,p,col,1); fig(c,o,OC,-1);
  if(t>rel&&t<arr){ const u=ph(t,rel,arr); proj(c,lerp(x0,tx,u),G-62,s.kind||'ball',t); }
  if(s.then!=='jump') shield(c,OX-14,G-58,ph(t,arr,arr+.35),-1);
  let cap='SP 丟波';
  if(t>arr-.2) cap=s.then==='jump'?'逼對手跳 → 換對空打他':'對手只能擋 → 你繼續控場';
  return {cap, seg:onSeg(t,.35)?0:-1};
}};

TPL.chargeFire={D:3.1,f(c,t,n,s,col){
  const rel=1.42, x0=PX+38, tx=OX-18, arr=rel+(tx-x0)/150;
  const p=K(t,[[1.15,P('cblock',{x:PX})],[1.3,P('fire0',{x:PX})],[1.42,P('fire1',{x:PX})],[1.9,P('fire1',{x:PX})],[2.1,P('idle',{x:PX})]]);
  let o=K(t,[[.25,P('idle',{x:OX})],[.5,P('low',{x:PX+62})],[.7,P('low',{x:PX+62})],[1.0,P('idle',{x:OX})],[arr-.1,P('block',{x:OX})],[arr+.4,P('idle',{x:OX+5})]]);
  ground(c); fig(c,p,col,1); fig(c,o,OC,-1);
  if(t<1.2) meter(c,PX,70,ph(t,0,1.0),'#9fe870',t<1.0?'蓄力中':'蓄滿！');
  shield(c,PX+20,G-18,ph(t,.58,.9),1);
  if(t>rel&&t<arr) proj(c,lerp(x0,tx,ph(t,rel,arr)),G-62,s.kind||'sonic',t);
  shield(c,OX-14,G-58,ph(t,arr,arr+.35),-1);
  return {cap:t<1.15?'蹲著擋＝同時在蓄力':'蓄滿 → 出招', seg:onSeg(t,1.2)?0:-1};
}};

TPL.poke={D:3.1,f(c,t,n,s,col){
  let kind=s.kind; if(kind==='alt') kind=n%2?'stand':'low';
  const pk={low:'low',stand:'stkick',punch:'heavy',headbutt:'hbutt'}[kind];
  const ox0=160, cT=.56, blocked=!!s.blocked;
  const fr=[[.05,P('idle',{x:PX})],[.38,P('idle',{x:PX+18})],[.5,P(pk,{x:PX+18})],[.74,P(pk,{x:PX+18})],[.92,P('idle',{x:PX+18})]];
  let o=P(blocked?(kind==='low'?'cblock':'block'):'idle',{x:ox0});
  let cap='中距離戳', seg=onSeg(t,.42)?0:-1, extra=null;
  const f=s.follow||'none';
  if(f==='fire'){ fr.push([1.0,P('fire1',{x:PX+18})],[1.3,P('idle',{x:PX+18})]);
    extra=()=>{ if(t>.92&&t<1.08) proj(c,lerp(PX+52,ox0-10,ph(t,.92,1.08)),G-62,'ball',t); spark(c,ox0-10,G-60,ph(t,1.08,1.35)); };
    if(onSeg(t,.85)) seg=1; }
  if(f==='jinrai'){ fr.push([.95,P('hikick',{x:PX+38})],[1.15,P('hikick',{x:PX+40})],[1.45,P('idle',{x:PX+38})]);
    extra=()=>spark(c,ox0-8,G-72,ph(t,1.0,1.3)); if(onSeg(t,.85)) seg=1; }
  if(f==='rush'){ fr.push([.95,P('dash',{x:PX+22})],[1.25,P('dash',{x:PX+52})],[1.38,P('heavy',{x:PX+56})],[1.6,P('heavy',{x:PX+56})],[1.85,P('idle',{x:PX+56})]);
    extra=(p)=>{ if(t>.95&&t<1.35) ghost(c,p,'#4dffa6',1,9); spark(c,ox0+12,G-62,ph(t,1.4,1.7)); };
    if(t>.92) cap='打中 → 有鬥氣就綠衝追'; if(onSeg(t,.9)&&s.seg2) seg=1; }
  if(f==='stock'){ fr.push([1.0,P('stkick',{x:PX+18})],[1.2,P('idle',{x:PX+18})]);
    extra=()=>{ const u=ph(t,1.0,1.4); if(u>0&&u<1) glowBall(c,lerp(ox0-20,PX+18,u),lerp(G-50,G-100,u),5,'#c77dff');
      orbs(c,PX+18,G-104,t>1.4?1:0,2,'#c77dff'); if(t>1.4) txt(c,PX+18,G-116,'風破 +1','#e0b3ff',12); };
    if(onSeg(t,.95)) seg=1; if(t>.9) cap='被擋 → 接 ←SP 存風破'; }
  const p=K(t,fr);
  // 對手反應
  if(!blocked){
    if(s.knock) o=t<cT?o:koPose(t,cT,ox0,0,ox0+40,2.6);
    else if(f==='rush') o=K(t,[[cT,P('idle',{x:ox0})],[cT+.05,P('hit',{x:ox0+4})],[1.38,P('hit',{x:ox0+8})],[1.42,P('hit',{x:ox0+14})],[1.9,P('hit',{x:ox0+40})],[2.4,P('idle',{x:ox0+40})]]);
    else if(f==='fire'||f==='jinrai') o=K(t,[[cT,P('idle',{x:ox0})],[cT+.05,P('hit',{x:ox0+4})],[1.05,P('hit',{x:ox0+6})],[1.4,P('hit',{x:ox0+38})],[1.9,P('idle',{x:ox0+38})]]);
    else o=K(t,[[cT,P('idle',{x:ox0})],[cT+.05,P('hit',{x:ox0+6})],[cT+.4,P('hit',{x:ox0+12})],[cT+.8,P('idle',{x:ox0+12})]]);
  }
  ground(c); const pp=fig(c,p,col,1); fig(c,o,OC,-1);
  if(extra) extra(p);
  const hy=kind==='low'?G-12:kind==='headbutt'?G-62:G-48;
  if(blocked) shield(c,ox0-14,hy,ph(t,cT,cT+.35),-1); else spark(c,ox0-10,hy,ph(t,cT,cT+.3));
  if(t>cT&&t<cT+.5&&!blocked) txt(c,ox0,G-92,s.kind==='alt'?(kind==='low'?'下段':'站重腳'):'打中！','#ffe28a',12,1-ph(t,cT+.3,cT+.5));
  return {cap, seg};
}};

TPL.assist={D:3.4,f(c,t,n,s,col){
  const hits=s.hits||3, times=[.45,.8,1.15].slice(0,hits), ox0=160;
  const seq=s.first==='headbutt'?['hbutt']:['punch','stkick','upc1'];
  const fr=[[.1,P('idle',{x:PX+18})]];
  times.forEach((h,i)=>{ const nm=seq[i%seq.length]; fr.push([h-.08,P('idle',{x:PX+18+i*4})],[h,P(nm,{x:PX+20+i*4,y:nm==='upc1'?14:0})],[h+.16,P(nm,{x:PX+20+i*4,y:nm==='upc1'?14:0})]); });
  const last=times[times.length-1];
  fr.push([last+.35,P('idle',{x:PX+26})]);
  let cap='按住 Auto 一直按 → 自動連段';
  if(s.finisher==='super'){ fr.push([1.6,P('dash',{x:PX+26})],[1.8,P('heavy',{x:PX+60})],[2.1,P('heavy',{x:PX+60})],[2.4,P('idle',{x:PX+56})]); if(t>1.5) cap='有超必殺條 → 自動放 SA3'; }
  if(s.finisher==='drink'){ fr.push([1.7,P('drink',{x:PX+26})],[2.3,P('drink',{x:PX+26})],[2.5,P('idle',{x:PX+26})]); if(t>1.55) cap='打完還順便喝酒加等級'; }
  const p=K(t,fr);
  let o;
  if(s.finisher==='super'&&t>1.8) o=koPose(t,1.8,ox0+10,0,250,2.9);
  else if(t>times[0]) o=K(t,[[times[0],P('hit',{x:ox0})],[last+.3,P('hit',{x:ox0+4+hits*3})],[last+.8,P('idle',{x:ox0+4+hits*3})]]);
  else o=P('idle',{x:ox0});
  ground(c);
  if(s.finisher==='super'&&t>1.5&&t<2.4) dim(c,.45*Math.min(1,ph(t,1.5,1.6))*(1-ph(t,2.2,2.4)));
  if(s.finisher==='super'&&t>1.55&&t<1.85) ghost(c,p,'#ffd84d',1,10);
  fig(c,p,col,1); fig(c,o,OC,-1);
  let shown=0; times.forEach((h,i)=>{ spark(c,ox0-8,G-50-i*6,ph(t,h,h+.28)); if(t>=h) shown=i+1; });
  if(shown&&t<2.6) txt(c,W-40,46,`${shown} HIT`,'#ffe28a',16);
  if(s.finisher==='super'){ flash(c,ph(t,1.5,1.75),'#ffe28a'); spark(c,ox0+12,G-60,ph(t,1.8,2.2),'#ffd84d',1.8); if(t>1.6&&t<2.5) txt(c,W/2,70,'SA3','#ffd84d',24); }
  if(s.finisher==='drink'&&t>1.7){ const lv=Math.min(5,1+n%4); orbs(c,PX+26,G-104,t>2.2?lv+1:lv,5,'#ffd84d'); if(t>2.2) txt(c,PX+26,G-116,'酒量 +1','#ffe28a',12); }
  const segOn=times.some(h=>onSeg(t,h-.05,h+.12));
  return {cap, seg:segOn?0:-1};
}};

TPL.reversal={D:3.1,f(c,t,n,s,col){
  const fT=1.15, hitT=1.32, ox0=140;
  let p=K(t,[[fT,P('cblock',{x:PX})],[fT+.06,P('crouch',{x:PX})],[hitT,P('rise',{x:PX,y:44})],[hitT+.25,P('rise',{x:PX,y:44})],[hitT+.65,P('idle',{x:PX})]]);
  if(t>fT) p.rot=-TAU*ease(ph(t,fT+.03,hitT+.3));
  let o=t<hitT?K(t,[[.3,P('idle',{x:ox0})],[.42,P('punch',{x:ox0})],[.6,P('idle',{x:ox0})],[.8,P('punch',{x:ox0})],[1.0,P('idle',{x:ox0})],[1.1,P('punch',{x:ox0})]]):koPose(t,hitT,ox0,0,210,2.6);
  ground(c); fig(c,p,col,1); fig(c,o,OC,-1);
  shield(c,PX+20,G-40,ph(t,.45,.75),1); shield(c,PX+20,G-40,ph(t,.83,1.1),1);
  flash(c,ph(t,fT,fT+.3)); if(t>fT&&t<fT+.7) txt(c,PX,52,'OD 無敵','#fff',14);
  spark(c,ox0-6,G-62,ph(t,hitT,hitT+.3));
  return {cap:t<fT?'被壓著打，先蹲擋':'看準時機 → 無敵反擊', seg:onSeg(t,fT)?0:-1};
}};

TPL.armor={D:3.1,f(c,t,n,s,col){
  const ox0=165, pT=.4, oT=.62, hT=1.0;
  const g=t>pT&&t<hT+.1?1:0;
  let p=K(t,[[pT-.05,P('idle',{x:PX+15})],[pT+.08,P(s.heavy?'idle':'stance',{x:PX+15,glow:1,glowCol:'#ffe28a'})],[.85,P(s.heavy?'idle':'stance',{x:PX+15,glow:1,glowCol:'#ffe28a'})],[hT,P('heavy',{x:PX+26})],[hT+.3,P('heavy',{x:PX+26})],[hT+.6,P('idle',{x:PX+24})]]);
  p.glow=g; p.glowCol='#ffe28a';
  let o=t<hT?K(t,[[.4,P('idle',{x:ox0})],[oT,P('punch',{x:ox0-8})],[.85,P('punch',{x:ox0-8})]]):koPose(t,hT,ox0-8,0,225,2.7);
  ground(c); fig(c,p,col,1); fig(c,o,OC,-1);
  spark(c,PX+32,G-62,ph(t,oT,oT+.3),'#ffffff',.8);
  if(t>oT&&t<hT) txt(c,PX+15,G-98,'硬吃！','#ffe28a',14);
  spark(c,ox0-14,G-60,ph(t,hT,hT+.3));
  return {cap:t<oT?'按下去 → 身上有霸體':'硬吃一下，再打回去', seg:onSeg(t,pT)?0:-1};
}};

TPL.stance3={D:3.3,f(c,t,n,s,col){
  const b=n%3, ox0=162, aT=1.1;
  const st=P('stance',{x:PX+20,glow:1,glowCol:'#ffe28a'});
  const fin=[P('smash',{x:PX+28}),P('low',{x:PX+24}),P('grab',{x:PX+30})][b];
  const pre=[P('over',{x:PX+24}),P('crouch',{x:PX+22}),P('grab',{x:PX+26})][b];
  let p=K(t,[[.25,P('idle',{x:PX+20})],[.4,st],[.85,st],[aT-.1,pre],[aT,fin],[aT+.35,fin],[aT+.7,P('idle',{x:PX+24})]]);
  if(t>.4&&t<.95) p.glow=1;
  const oGuard=b===0?'cblock':'block';
  let o=P(oGuard,{x:ox0});
  if(t>aT){ if(b===2){ const u=ph(t,aT,aT+.5); o=t<aT+.5?P('hit',{x:lerp(ox0,PX+40,u),y:Math.sin(PI*u)*40,rot:-PI*u}):koPose(t,aT+.5,PX+40,0,PX+48,2.8); }
            else o=koPose(t,aT,ox0,0,ox0+34,2.8); }
  ground(c); fig(c,p,col,1); fig(c,o,OC,-1);
  const hy=[G-78,G-10,G-50][b];
  spark(c,ox0-12,hy,ph(t,aT,aT+.3)); if(b===2) spark(c,PX+40,G-8,ph(t,aT+.5,aT+.8),'#ffd27a',1.3);
  ['中段','下段','摔'].forEach((w,i)=>txt(c,W/2-56+i*56,H-10,w,i===b?'#ffe28a':'rgba(239,230,210,.35)',13));
  const caps=['派生中段：蹲著擋不住','派生下段：站著擋不住','派生摔：一直擋會被摔'];
  return {cap:t<.9?'按住 →SP 擺安全帽':caps[b], seg:onSeg(t,.35)?0:-1};
}};

TPL.grab={D:3.2,f(c,t,n,s,col){
  const ox0=165, gT=.72;
  const walk=ph(t,.1,.65);
  let p=t<gT?P(Math.floor(t*10)%2?'run1':'run2',{x:lerp(PX,140,walk),lean:.2}):K(t,[[gT,P('grab',{x:140})],[gT+.25,P('lift',{x:140})],[1.4,P('lift',{x:140})],[1.7,P('idle',{x:140})]]);
  let o=P('block',{x:ox0});
  const k=s.kind;
  if(t>gT){
    if(k==='pile'){ const u=ph(t,gT+.1,1.35);
      if(t<1.35){ o=P('hit',{x:lerp(ox0,148,ph(t,gT,gT+.2)),y:Math.sin(PI*u)*60,rot:PI*Math.min(1,u*2)}); p=P('airgrab',{x:140,y:Math.sin(PI*u)*55}); }
      else o=koPose(t,1.35,148,0,156,2.8); }
    else { const u=ph(t,gT+.1,1.3);
      o=t<1.3?P('hit',{x:lerp(ox0,PX+10,u),y:Math.sin(PI*u)*55,rot:-PI*u}):koPose(t,1.3,PX+10,0,PX,2.8); }
  }
  ground(c); fig(c,p,col,1); fig(c,o,OC,-1);
  const landX=k==='pile'?150:PX+10;
  spark(c,landX,G-6,ph(t,k==='pile'?1.35:1.3,(k==='pile'?1.35:1.3)+.35),'#ffd27a',k==='pile'?1.8:1.3);
  if(k==='medal'){ const lv=1+n%4; orbs(c,140,G-108,t>1.35?lv+1:lv,5,'#ffd84d'); if(t>1.35) txt(c,140,G-120,'獎牌 +1','#ffe28a',12); }
  return {cap:t<gT?'對手一直擋…':'走過去一鍵指令投！', seg:onSeg(t,gT-.05)?0:-1};
}};

TPL.slaps={D:2.9,f(c,t,n,s,col){
  const ox0=160, on=t>.3&&t<1.7;
  const p=P(on?'punch':'idle',{x:PX+25});
  ground(c);
  if(on) for(let i=0;i<3;i++){ const a=1.35+.25*i+Math.sin(t*45+i)*.15; fig(c,Object.assign({},p,{aF:[a,0],aB:[a-.15,.1],alpha:i?.35:1}),col,1); }
  else fig(c,p,col,1);
  fig(c,P('block',{x:ox0}),OC,-1);
  if(on){ const u=(t*6)%1; shield(c,ox0-14,G-56+Math.sin(t*30)*6,u,-1); }
  meter(c,ox0,G-112,1-ph(t,.3,1.7)*.45,'#4dffa6','對手鬥氣');
  if(t>1.7) txt(c,ox0,G-124+0,'','#fff');
  return {cap:t<1.8?'被擋也不虧（±0）':'還會一直削對手鬥氣條', seg:onSeg(t,.3)?0:-1};
}};

TPL.headbutt={D:2.9,f(c,t,n,s,col){
  const ox0=200, hT=.86;
  let p=K(t,[[.3,P('idle',{x:PX})],[.45,P('cblock',{x:PX})],[.55,P('fly',{x:PX+20})],[hT,P('fly',{x:ox0-36})],[hT+.25,P('crouch',{x:ox0-44})],[hT+.6,P('idle',{x:ox0-46})]]);
  let o=t<hT?P('idle',{x:ox0}):koPose(t,hT,ox0,0,265,2.6);
  ground(c);
  if(t>.55&&t<hT) ghost(c,p,col,1,10);
  fig(c,p,col,1); fig(c,o,OC,-1);
  spark(c,ox0-12,G-44,ph(t,hT,hT+.3));
  return {cap:'←SP 頭槌：牽制、對空、收尾都用它', seg:onSeg(t,.42)?0:-1};
}};

TPL.stock={D:3.1,f(c,t,n,s,col){
  const times=[.4,1.4], scol=s.col||'#58d6c8';
  let p=P('idle',{x:PX});
  times.forEach(h=>{ if(t>h&&t<h+.55) p=P('stance',{x:PX,glow:.8,glowCol:scol}); });
  ground(c); fig(c,p,col,1); fig(c,P('idle',{x:OX}),OC,-1);
  times.forEach(h=>{ if(t>h&&t<h+.55) swirl(c,PX,G-44,t,scol); });
  const cnt=(t>.75?1:0)+(t>1.75?1:0);
  orbs(c,PX,G-104,cnt,2,scol);
  times.forEach((h,i)=>{ if(t>h+.35&&t<h+.9) txt(c,PX,G-116,`${s.name||'存量'} +1`,scol,12); });
  return {cap:t<2.1?`先存${s.name||'存量'}（建議 2 個）`:'存好了 → 招式變強', seg:times.some(h=>onSeg(t,h))?0:-1};
}};

TPL.spireMix={D:3.5,f(c,t,n,s,col){
  const b=n%2, ox0=168, lT=.82, aT=1.25;
  const u=ph(t,.3,lT);
  let p;
  if(t<.3) p=P('idle',{x:PX});
  else if(t<lT) p=P('jump',{x:lerp(PX,ox0-30,u),y:Math.sin(PI*u)*36,rot:TAU*u});
  else if(b===0) p=K(t,[[lT,P('idle',{x:ox0-30})],[aT-.05,P('idle',{x:ox0-30})],[aT,P('punch',{x:ox0-28})],[aT+.25,P('punch',{x:ox0-28})],[aT+.5,P('idle',{x:ox0-28})]]);
  else p=K(t,[[lT,P('idle',{x:ox0-30})],[aT,P('grab',{x:ox0-26})],[aT+.2,P('lift',{x:ox0-26})],[aT+.9,P('lift',{x:ox0-26})],[aT+1.2,P('idle',{x:ox0-26})]]);
  let o=P(b===0?'block':'block',{x:ox0});
  if(t>aT){ if(b===0) o=K(t,[[aT,P('hit',{x:ox0+4})],[aT+.5,P('hit',{x:ox0+10})],[aT+.9,P('idle',{x:ox0+10})]]);
    else { const v=ph(t,aT+.1,aT+.75); o=t<aT+.75?P('hit',{x:ox0-14,y:Math.sin(PI*v)*48,rot:TAU*v}):koPose(t,aT+.75,ox0-14,0,ox0-6,3.0); } }
  ground(c); fig(c,p,col,1); fig(c,o,OC,-1);
  shield(c,ox0-14,G-56,ph(t,lT,lT+.3),-1);
  if(b===0) spark(c,ox0-12,G-62,ph(t,aT,aT+.3)); else spark(c,ox0-14,G-6,ph(t,aT+.75,aT+1.05),'#ffd27a',1.5);
  let cap='↓SP 鷹塔飛過去'; if(t>lT) cap='被擋還是你先動'; if(t>aT-.1) cap=b===0?'→ 打（輕攻擊）':'→ 摔（SP 指令投）';
  return {cap, seg:onSeg(t,.28)?0:-1};
}};

TPL.rushStock={D:2.9,f(c,t,n,s,col){
  const ox0=190, hT=.82;
  let p=K(t,[[.35,P('idle',{x:PX})],[.45,P('stkick',{x:PX+6,glow:1,glowCol:'#c77dff'})],[hT,P('stkick',{x:ox0-46,glow:1,glowCol:'#c77dff'})],[hT+.2,P('stkick',{x:ox0-44})],[hT+.5,P('idle',{x:ox0-44})]]);
  let o=t<hT?P('idle',{x:ox0}):K(t,[[hT,P('hit',{x:ox0+4})],[hT+.4,P('hit',{x:ox0+24})],[hT+.9,P('idle',{x:ox0+24})]]);
  ground(c); if(t>.45&&t<hT) ghost(c,p,'#c77dff',1,9); fig(c,p,col,1); fig(c,o,OC,-1);
  orbs(c,p.x,G-104,t<.45?1:0,2,'#c77dff');
  spark(c,ox0-10,G-46,ph(t,hT,hT+.3));
  return {cap:t<.4?'存了 1 個風破':'SP 歲破衝往前推', seg:onSeg(t,.4)?0:-1};
}};

TPL.sprintMix={D:3.4,f(c,t,n,s,col){
  const b=n%2, ox0=172, aT=.86;
  let p;
  if(t<.3) p=P('idle',{x:PX});
  else if(t<aT) p=P(Math.floor(t*12)%2?'run1':'run2',{x:lerp(PX,ox0-42,ph(t,.3,aT))});
  else if(b===0) p=K(t,[[aT,P('slide',{x:ox0-40})],[aT+.25,P('slide',{x:ox0-24})],[aT+.5,P('slide',{x:ox0-20})],[aT+.85,P('idle',{x:ox0-26})]]);
  else p=K(t,[[aT,P('jump',{x:ox0-36,y:0})],[aT+.18,P('jump',{x:ox0-30,y:22})],[aT+.32,P('grab',{x:ox0-26})],[aT+.55,P('lift',{x:ox0-26})],[aT+1.1,P('idle',{x:ox0-26})]]);
  let o=P(b===0?'block':'cblock',{x:ox0});
  if(b===0&&t>aT+.22) o=koPose(t,aT+.22,ox0,0,ox0+30,3.0);
  if(b===1&&t>aT+.32){ const v=ph(t,aT+.4,aT+.9); o=t<aT+.9?P('hit',{x:lerp(ox0,PX+40,v),y:Math.sin(PI*v)*45,rot:-PI*v}):koPose(t,aT+.9,PX+40,0,PX+46,3.0); }
  ground(c); if(t>.3&&t<aT) ghost(c,p,col,1,8,2); fig(c,p,col,1); fig(c,o,OC,-1);
  if(b===0) spark(c,ox0-12,G-10,ph(t,aT+.22,aT+.5)); else spark(c,PX+40,G-6,ph(t,aT+.9,aT+1.2),'#ffd27a',1.3);
  ['下段滑鏟','靠近摔'].forEach((w,i)=>txt(c,W/2-50+i*100,H-10,w,i===b?'#ffe28a':'rgba(239,230,210,.35)',13));
  return {cap:t<aT?'→SP 疾馳衝過去':(b===0?'↓＋攻擊：滑鏟（站著擋不住）':'靠近自動跳起 → 按攻擊：摔'), seg:onSeg(t,.28)?0:-1};
}};

TPL.roll={D:3.2,f(c,t,n,s,col){
  const b=n%2, ox0=180, hT=.8;
  const inBall=t>.35&&t<(b===0?1.05:1.15);
  let bx=lerp(PX,ox0-22,ph(t,.4,hT)), by=G-15;
  if(t>hT){ const v=ph(t,hT,b===0?1.05:1.15); bx=lerp(ox0-22,b===0?ox0-50:ox0-40,v); by=G-15-Math.sin(PI*v)*30; }
  let p=t<.35?P('crouch',{x:PX}):P(b===1&&t>1.15?'hit':'idle',{x:b===0?ox0-52:ox0-40});
  let o;
  if(b===0) o=t<hT?P('idle',{x:ox0}):koPose(t,hT,ox0,0,ox0+40,2.8);
  else o=K(t,[[hT-.1,P('idle',{x:ox0})],[hT,P('block',{x:ox0})],[1.25,P('block',{x:ox0})],[1.4,P('heavy',{x:ox0-4})],[1.7,P('heavy',{x:ox0-4})],[2.0,P('idle',{x:ox0})]]);
  ground(c);
  if(inBall) ball(c,bx,by,15,col,t*22); else fig(c,p,col,1);
  fig(c,o,OC,-1);
  if(b===0) spark(c,ox0-12,G-30,ph(t,hT,hT+.3)); else { shield(c,ox0-14,G-30,ph(t,hT,hT+.35),-1); spark(c,ox0-46,G-58,ph(t,1.45,1.75)); }
  if(b===1&&t>1.2) txt(c,ox0-40,G-100,'被擋很虧！','#ff7a6b',13);
  return {cap:t<hT?'←SP 滾球衝過去':(b===0?'打中！':'被擋 → 會被打，別一直滾'), seg:onSeg(t,.3)?0:-1};
}};

TPL.trap={D:3.4,f(c,t,n,s,col){
  ground(c);
  if(s.kind==='spike'){
    const hitT=.95, ju=ph(t,.3,1.1);
    let o=t<hitT?P(ju<.25?'jump':'jkick',{x:lerp(OX,150,ju),y:Math.sin(PI*ju)*60}):koPose(t,hitT,lerp(OX,150,.81),30,200,2.8);
    const p=K(t,[[.42,P('idle',{x:PX})],[.52,P('fire1',{x:PX,aF:[1.0,0]})],[1.0,P('fire1',{x:PX,aF:[1.0,0]})],[1.3,P('idle',{x:PX})]]);
    fig(c,p,col,1);
    const h=60*ease(ph(t,.62,.92))*(1-ph(t,1.4,1.7)), sx=158;
    if(h>1){ c.save(); c.fillStyle='#b07bff'; c.shadowColor='#b07bff'; c.shadowBlur=14;
      for(let i=-1;i<=1;i++){ c.beginPath(); c.moveTo(sx+i*10-6,G); c.lineTo(sx+i*10,G-h*(i?0.7:1)); c.lineTo(sx+i*10+6,G); c.fill(); } c.restore(); }
    fig(c,o,OC,-1); spark(c,sx-4,G-62,ph(t,hitT,hitT+.3));
    return {cap:t<.5?'對手跳過來…':'SP 地刺從地上刺出來', seg:onSeg(t,.48)?0:-1};
  }
  // 娃娃
  const ox0=200, exT=2.05;
  let o=t<1.15?P('down',{x:ox0}):(t<exT?mix(P('down',{x:ox0}),P('block',{x:ox0}),ease(ph(t,1.15,1.45))):koPose(t,exT,ox0,0,240,9));
  const ju=ph(t,1.5,1.95);
  let p=t<1.5?K(t,[[.3,P('idle',{x:140})],[.42,P('place',{x:140})],[.8,P('place',{x:140})],[1.0,P('idle',{x:140})]]):(t<1.95?P('jump',{x:lerp(140,232,ju),y:Math.sin(PI*ju)*70}):P('idle',{x:232}));
  const face=t>1.75?-1:1;
  fig(c,p,col,face); fig(c,o,OC,-1);
  if(t>.5&&t<exT){ const dx=lerp(156,ox0-16,ph(t,.5,1.4)), dy=G-8-Math.abs(Math.sin(t*9))*8;
    c.save(); c.fillStyle=col; c.beginPath(); c.arc(dx,dy-8,5,0,TAU); c.fill(); c.fillRect(dx-4,dy-4,8,9); c.restore(); }
  spark(c,ox0-10,G-30,ph(t,exT,exT+.4),'#ff9a3d',1.8);
  return {cap:t<1.4?'擊倒後放娃娃':'跳來跳去，讓對手猜', seg:onSeg(t,.36)?0:-1};
}};

TPL.zone={D:3.4,f(c,t,n,s,col){
  const px=60, ox0=250;
  const p=K(t,[[.2,P('idle',{x:px})],[.35,P('fire0',{x:px})],[.48,P('fire1',{x:px})],[.8,P('fire1',{x:px})],[1.1,P('idle',{x:px})],[1.25,P('over',{x:px})],[1.4,P('fire1',{x:px,aF:[2.2,0]})],[1.8,P('idle',{x:px})]]);
  const a1=.48, r1=a1+(ox0-18-(px+38))/110;
  let o=K(t,[[r1-.2,P('idle',{x:ox0})],[r1-.08,P('block',{x:ox0})],[r1+.4,P('block',{x:ox0})],[r1+.6,P('idle',{x:ox0})]]);
  const a2=1.4, r2=2.25;
  if(s.kind==='dhalsim'&&t>r2) o=K(t,[[r2,P('hit',{x:ox0+4})],[r2+.4,P('hit',{x:ox0+8})],[r2+.8,P('idle',{x:ox0+8})]]);
  ground(c); fig(c,p,col,1); fig(c,o,OC,-1);
  if(t>a1&&t<r1) proj(c,lerp(px+38,ox0-18,ph(t,a1,r1)),G-62,s.kind==='jp'?'purple':'flame',t);
  shield(c,ox0-14,G-58,ph(t,r1,r1+.35),-1);
  if(s.kind==='dhalsim'&&t>a2&&t<r2){ const u=ph(t,a2,r2); proj(c,lerp(px+30,ox0-6,u),lerp(G-80,G-50,u)-Math.sin(PI*u)*70,'flame',t); }
  if(s.kind==='dhalsim') spark(c,ox0-6,G-56,ph(t,r2,r2+.3),'#ff9a3d');
  return {cap:s.kind==='jp'?'遠距離鋪道具，不讓對手靠近':'丟火＋拱炎，對手很難靠近', seg:onSeg(t,.35)?0:-1};
}};

TPL.teleport={D:3.2,f(c,t,n,s,col){
  const wx=22, ox0=86, tp=1.05;
  ground(c);
  c.save(); c.fillStyle='rgba(201,162,74,.25)'; c.fillRect(0,0,wx,G); c.restore(); txt(c,wx/2+2,G-60,'牆','rgba(239,230,210,.6)',11);
  let p, face=1;
  if(t<tp) p=P('cblock',{x:46});
  else if(t<1.25) p=P('idle',{x:46,alpha:1-ph(t,tp,1.25)});
  else { p=P('idle',{x:240,alpha:ph(t,1.35,1.55)}); face=-1; }
  let o=K(t,[[.25,P('idle',{x:ox0})],[.38,P('punch',{x:ox0})],[.55,P('idle',{x:ox0})],[.7,P('punch',{x:ox0})],[.88,P('idle',{x:ox0})],[1.3,P('idle',{x:ox0})],[1.42,P('punch',{x:ox0})],[1.65,P('idle',{x:ox0})]]);
  if(t>1.9) o.lean=.12;
  fig(c,p,col,face); fig(c,o,OC,t>1.9?1:-1);
  if(t<tp){ shield(c,66,G-40,ph(t,.4,.7),1); shield(c,66,G-40,ph(t,.72,1.0),1); }
  if(t>tp&&t<1.3) swirl(c,46,G-44,t,'#ff9b45');
  if(t>1.35&&t<1.6) swirl(c,240,G-44,t,'#ff9b45');
  if(t>1.42&&t<1.9) txt(c,ox0-16,G-96,'打空了','#ffe28a',12);
  return {cap:t<tp?'被逼到牆角，一直挨打':'←/→＋輕中重：瞬移逃出', seg:onSeg(t,tp-.03)?0:-1};
}};

/* ---------------- 角色 → 三板斧動畫 ---------------- */
const COL={ken:'#ff5a3c',luke:'#4fa3ff',ryu:'#ece4d2',guile:'#7fcf5f',deejay:'#ffb238',marisa:'#ffcf3a',zangief:'#ff4b4b',manon:'#c98bff',
  honda:'#ff8fb6',lily:'#58d6c8',chunli:'#4a90ff',cammy:'#86dc5f',juri:'#c75cff',kimberly:'#ff8c3a',jamie:'#ffd84d',blanka:'#5fd35f',jp:'#a6b0ff',dhalsim:'#ff9b45'};
const ANIM={
  ken:[{T:'antiair',move:'uppercut',cap:'→SP 昇龍拳打下來！'},{T:'poke',kind:'low',follow:'jinrai'},{T:'assist',hits:2,finisher:'super'}],
  luke:[{T:'fireball',kind:'sand',then:'block'},{T:'poke',kind:'low',follow:'rush'},{T:'antiair',move:'uppercut',cap:'→SP 升龍打下來！'}],
  ryu:[{T:'fireball',kind:'ball',then:'jump'},{T:'antiair',move:'uppercut',cap:'→SP 昇龍拳打下來！'},{T:'poke',kind:'low',follow:'fire'}],
  guile:[{T:'chargeFire',kind:'sonic'},{T:'antiair',move:'flashkick',charge:true,cap:'↓蓄力＋SP 空翻腳刀！'},{T:'reversal'}],
  deejay:[{T:'chargeFire',kind:'slash'},{T:'antiair',move:'risekick',charge:true,cap:'↓蓄力＋SP 連環折刀！'},{T:'poke',kind:'stand',knock:true}],
  marisa:[{T:'armor'},{T:'antiair',move:'crouchpunch',cap:'↓重 往上打下來'},{T:'stance3'}],
  zangief:[{T:'poke',kind:'headbutt'},{T:'grab',kind:'pile'},{T:'armor',heavy:true}],
  manon:[{T:'poke',kind:'stand',follow:'rush'},{T:'grab',kind:'medal'},{T:'antiair',move:'risekick',od:true,cap:'Auto＋→SP OD 畫圈'}],
  honda:[{T:'headbutt'},{T:'slaps'},{T:'grab',kind:'throw'}],
  lily:[{T:'stock',name:'風纏',col:'#58d6c8'},{T:'spireMix'},{T:'antiair',move:'airgrab',cap:'→SP 抓下來摔！'}],
  chunli:[{T:'fireball',kind:'kiko',then:'block'},{T:'antiair',move:'risekick',cap:'→SP 天昇腳！'},{T:'poke',kind:'low',follow:'rush'}],
  cammy:[{T:'poke',kind:'punch'},{T:'antiair',move:'risekick',cap:'→SP 神槍砲！'},{T:'poke',kind:'low',follow:'rush'}],
  juri:[{T:'poke',kind:'low',follow:'stock',blocked:true},{T:'antiair',move:'risekick',cap:'→SP 天穿輪！'},{T:'rushStock'}],
  kimberly:[{T:'poke',kind:'punch',follow:'rush'},{T:'antiair',move:'spinkick',early:true,cap:'←SP 旋風腳，要早出'},{T:'sprintMix'}],
  jamie:[{T:'assist',hits:3,finisher:'drink'},{T:'poke',kind:'alt'},{T:'antiair',move:'risekick',early:true,cap:'→SP 張弓腿，偏慢要早按'}],
  blanka:[{T:'roll'},{T:'antiair',move:'vroll',cap:'↓SP 垂直滾動，要早出'},{T:'trap',kind:'doll'}],
  jp:[{T:'trap',kind:'spike'},{T:'antiair',move:'crouchpunch',cap:'↓重 往上打下來'},{T:'zone',kind:'jp'}],
  dhalsim:[{T:'zone',kind:'dhalsim'},{T:'antiair',move:'longpunch',cap:'←中 長手往上打'},{T:'teleport'}]
};

/* ---------------- 播放 ---------------- */
const items=[];
function setup(){
  document.querySelectorAll('canvas.mv').forEach(cv=>{
    const id=cv.dataset.c, i=+cv.dataset.i, spec=(ANIM[id]||[])[i]; if(!spec||!TPL[spec.T]) return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    cv.width=W*dpr; cv.height=H*dpr;
    const c=cv.getContext('2d'); c.scale(dpr,dpr);
    const card=cv.closest('.ax');
    const segs=[...card.querySelectorAll('.nota .seg')].filter(s=>s.firstElementChild&&s.firstElementChild.classList.contains('br'));
    items.push({cv,c,spec,tpl:TPL[spec.T],col:COL[id]||'#fff',segs,t:0,vis:false,lastSeg:-2});
  });
  const io=new IntersectionObserver(es=>es.forEach(e=>{const it=items.find(x=>x.cv===e.target); if(it) it.vis=e.isIntersecting;}),{rootMargin:'100px'});
  items.forEach(it=>io.observe(it.cv));
  let last=performance.now();
  function loop(now){
    const dt=Math.min(.05,(now-last)/1000)*SPEED; last=now;
    if(!window.__animPaused) for(const it of items){ if(!it.vis) continue; it.t+=dt; draw(it,it.t); }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
function draw(it,T){
  const D=it.tpl.D, n=Math.floor(T/D), t=T%D, c=it.c;
  c.fillStyle='#0d0b0a'; c.fillRect(0,0,W,H);
  const r=it.tpl.f(c,t,n,it.spec,it.col)||{};
  caption(c,r.cap);
  const sg=r.seg??-1;
  if(sg!==it.lastSeg){ it.segs.forEach((s,i)=>s.classList.toggle('lit',i===sg)); it.lastSeg=sg; }
}
/* 慢動作切換 */
document.addEventListener('click',e=>{
  const b=e.target.closest('.slowbtn'); if(!b) return;
  SPEED=SPEED===1?.4:1;
  document.querySelectorAll('.slowbtn').forEach(x=>{x.textContent=SPEED===1?'🐢 慢動作':'▶ 正常速度'; x.classList.toggle('on',SPEED!==1);});
});
/* 測試用：把所有動畫畫在第 t 秒 */
window.__animAt=(t,n=0)=>items.forEach(it=>draw(it,n*it.tpl.D+t));
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',setup); else setup();
})();

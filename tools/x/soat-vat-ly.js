// 🧪 SOÁT VẬT LÝ (31/12): bộ dò tự động gắn vào sim.js, mỗi trận báo 1 dòng "VL …" ở cột lỗi. Dùng khi thêm meme / sửa va chạm, đẩy lùi, biến hình:
//   node tools/x/sim.js <meme> --vs a,b --n 1 --arena space --inject tools/x/soat-vat-ly.js     (quét nhiều con: ≤ 20 con / lần, --par 3)
//   NaN = toạ độ / máu hỏng · NGOAI = tâm meme ra ngoài sân · MAU>MAX · CHONG = 2 thân đè nhau quá nửa bán kính · NHAY = 1 tick đi quá 2 lần cỡ thân. Dạng: <loại> <số tick> max<px> <con>@<giây>
//   CHỦ Ý, không phải lỗi: Cat.exe (thoát sân) · Chiyo-chichi (bay cao) · Morse THE LORD (mép sàn) · bị Bread Cat hút / nằm chảo Cornelius sát tường (NGOAI <20px) · Evil Larry, Wet Cat (đi xuyên) · bị nuốt / tóm / bê (CHONG) · dịch chuyển (NHAY)
(()=>{ let done=false; const M={}; const pos=new Map(); let lt=-1; const add=(k,v,s)=>{ const m=M[k]||(M[k]={n:0,v:0}); m.n++; if(v>m.v){ m.v=v; m.s=s; } };
const g=_bounceFighters; _bounceFighters=function(){ const r=g.apply(this,arguments); try{ soat(); }catch(e){} return r; };
function soat(){ if(tick===lt) return; lt=tick; const A=fighters.filter(f=>!f.dead&&f.hp>0);
 for(const f of A){ const T=(tick/60).toFixed(1);
  if(![f.x,f.y,f.vx,f.vy,f.size,f.hp].every(Number.isFinite)){ add('NaN',1,f.type+'@'+T); continue; }
  const o=Math.max(-f.x,-f.y,f.x-W,f.y-H); if(o>1) add('NGOAI',Math.round(o),f.type+'@'+T);
  if(f.hp>f.maxHp+0.5) add('MAU>MAX',Math.round(f.hp-f.maxHp),f.type+'@'+T);
  const p=pos.get(f); if(p){ const d=Math.hypot(f.x-p[0],f.y-p[1]); if(d>f.size*2) add('NHAY',Math.round(d),f.type+'@'+T); } pos.set(f,[f.x,f.y]); }
 for(let i=0;i<A.length;i++) for(let j=i+1;j<A.length;j++){ const a=A[i],b=A[j],c=a.size+b.size-Math.hypot(a.x-b.x,a.y-b.y); if(c>Math.min(a.size,b.size)*0.5){ add('CHONG',Math.round(c),a.type+'+'+b.type+'@'+(tick/60).toFixed(1)); } } }
setInterval(()=>{ if(!done && tick>200 && fighters.length && fighters.some(f=>f.dead||f.hp<=0)){ done=true; const m='VL '+Object.entries(M).map(([k,v])=>k+' '+v.n+'t max'+v.v+' '+v.s).join(' ; '); queueMicrotask(()=>{throw new Error(m)}); } },1); })();

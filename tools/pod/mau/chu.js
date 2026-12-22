// ✍️ Chữ logo kiểu tựa anime (Reggae One, OFL — bán hàng được): word() đặt từng chữ khít khung x0..x1, 2 đầu to hơn giữa (amp)
const NS='http://www.w3.org/2000/svg',$=(t,a,p,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x)e.textContent=x;p.appendChild(e);return e};
// 🎨 1 BẢN CHO CẢ ÁO ĐEN + TRẮNG: R, V sáng vừa → nổi trên cả 2 nền, dùng cho mọi nét đứng TRỰC TIẾP trên vải (nứt, gạch, chữ phụ). W, K chỉ đi CẶP (mặt kem luôn bọc viền đen)
const W='#f6f1e6',R='#e3203b',V='#8453ee',K='#0d0d0d',SRC=new URLSearchParams(location.search).get('src')||'';
function word(g,str,x0,x1,base,h,amp,layer){const n=str.length,m=[];let tot=0;const c=document.createElement('canvas').getContext('2d');c.font='1000px R';
 for(let i=0;i<n;i++){const u=n>1?i/(n-1)*2-1:0,s=1+amp*u*u,b=c.measureText(str[i]),w=b.actualBoundingBoxLeft+b.actualBoundingBoxRight;m.push({s,w,l:b.actualBoundingBoxLeft,a:b.actualBoundingBoxAscent});tot+=w*s}
 const gap=h*.075,sx=(x1-x0-gap*(n-1))/tot;let x=x0;m.forEach((q,i)=>{const sy=h*q.s/q.a,w=q.w*q.s*sx;$('text',Object.assign({'font-size':1000,transform:`translate(${x+q.l*q.s*sx} ${base+(q.s-1)*h*.35}) scale(${q.s*sx} ${sy})`,'stroke-linejoin':'miter','vector-effect':'non-scaling-stroke'},layer),g,str[i]);x+=w+gap})}
const st=(c,w)=>({fill:c,stroke:c,'stroke-width':w});
// logo(g, vẽ(lớp,dời)) : bóng tím → bóng đỏ → viền đen → mặt trắng
const logo=(p,f,k=1)=>{for(const [c,w,o] of [[V,88,86],[R,88,44],[K,88,0],[W,16,0]]){const g=$('g',{transform:`translate(${o*k} ${o*k})`},p);f(g,st(c,w*k))}};
const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const font=()=>document.fonts.load('100px R','Mミ');
const hinh=l=>Promise.all([...document.images,...document.querySelectorAll('image')].map(i=>i.decode?i.decode().catch(()=>{}):0));

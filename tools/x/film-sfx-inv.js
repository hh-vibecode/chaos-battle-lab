// Kiểm kê tiếng Final 1: mọi mục sfx [giây,'key',to,dài,'nhãn'] trong các file phim → JSON + bảng tóm
const fs=require('fs'), path=require('path');
const ROOT=process.argv[2]||'.';
const FILES=['film-fin1.js','film-kenhintro.js','film-fin1c5.js','film-fin1c6.js','film-fin1f2.js','film-fin1f3.js','film-fin1f1.js','film-fin1c4.js','film-fin1c7.js'];
// AUDIO_SAMPLES: key -> file
const game=fs.readFileSync(path.join(ROOT,'js/game.js'),'utf8');
const map={};
const am=game.indexOf('AUDIO_SAMPLES');
const seg=game.slice(am, am+400000);
for(const m of seg.matchAll(/['"]?([a-zA-Z0-9_]+)['"]?\s*:\s*['"]([^'"]+\.(?:mp3|wav|ogg|m4a))['"]/g)) if(!map[m[1]]) map[m[1]]=m[2];
const out=[];
for(const f of FILES){
  const p=path.join(ROOT,'js',f); if(!fs.existsSync(p)){ console.error('thiếu',f); continue; }
  const src=fs.readFileSync(p,'utf8');
  const re=/\[\s*([^,\[\]]{1,60}?)\s*,\s*'([a-zA-Z0-9_]+)'\s*,\s*([0-9.]+)\s*,\s*([^,\]]{1,40}?)\s*,\s*'([^']{3,300})'\s*\]/g;
  for(const m of src.matchAll(re)){
    const line=src.slice(0,m.index).split('\n').length;
    out.push({file:f,line,t:m[1].trim(),key:m[2],vol:+m[3],dur:m[4].trim(),label:m[5],src:map[m[2]]||null});
  }
}
fs.writeFileSync(process.argv[3]||'fin1-sfx.json',JSON.stringify(out,null,1));
const byFile={}; for(const o of out) byFile[o.file]=(byFile[o.file]||0)+1;
const keys=new Set(out.map(o=>o.key));
console.log('mục tiếng:',out.length,'· key khác nhau:',keys.size,'· thiếu file:',[...keys].filter(k=>!map[k]).join(',')||'không');
console.log(byFile);

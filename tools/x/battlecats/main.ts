import { AnimUnit } from "../bc2/r/src/AnimUnit";
import { ImgCut } from "../bc2/r/src/ImgCut";
import { MaModel } from "../bc2/r/src/MaModel";
import { MaAnim } from "../bc2/r/src/MaAnim";
import { StrLineStream } from "../bc2/r/src/StrLineStream";
import { Canvas2DGraphics } from "../bc2/r/src/canvas2d/Canvas2DGraphics";
// lớp sáng cộng (nền đen): đổi độ sáng thành độ trong → dùng được trên nền trong
const glowOf = new WeakMap<any, any>();
function glowImg(b: any) { let c = glowOf.get(b); if (c) return c; c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d')!; g.drawImage(b, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const m = Math.max(p[i], p[i + 1], p[i + 2]); if (m) { const k = 255 / m; p[i] *= k; p[i + 1] *= k; p[i + 2] *= k; } p[i + 3] = p[i + 3] * m / 255; } g.putImageData(d, 0, 0); glowOf.set(b, c); return c; }
class G extends Canvas2DGraphics { gl = false; drawBG() { this.clearWindow(); } setBG() {}
  setComposite(m: any, o: number, gw: number) { super.setComposite(m, o, gw === 1 ? 0 : gw); this.gl = gw === 1 && m === 3; }
  drawImage(b: any, x: number, y: number, w: number, h: number) { (this as any).ctx.drawImage(this.gl ? glowImg(b.bitmap) : b.bitmap, b.x, b.y, b.w, b.h, x, y, w, h); } }
const K = 4;
class I { constructor(public bitmap: any, public x: number, public y: number, public w: number, public h: number) {} getWidth() { return this.w / K; } getHeight() { return this.h / K; } getSubimage(i: number, j: number, k: number, l: number) { return new I(this.bitmap, i * K, j * K, k * K, l * K); } }
const load = (s: string) => new Promise<HTMLImageElement>((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = s; });
const units: any = {};
(window as any).open1 = async (id: number, f: number, noShadow = true) => { const k = id + '_' + f; if (units[k]) return units[k];
  const d = (await (await fetch(`/u/${id}/a`)).json())[f]; const c = await load(`/up/m/${k}.png`);
  const cv = document.createElement('canvas'); const g = new G(cv as any); const cut = ImgCut.load(new StrLineStream(d[0]));
  const u = new AnimUnit(g as any, cut, new I(c, 0, 0, c.width, c.height) as any, MaModel.load(new StrLineStream(d[1])), d.slice(2).map((x: string) => MaAnim.load(new StrLineStream(x))));
  if (noShadow) cut.strs.forEach((s, i) => { if (/影$|影(停止|移動|攻撃|下)/.test(s) && !/影あり|影なし/.test(s)) (u.parts as any)[i] = null; });
  return units[k] = { u, cv, g, len: u.anims.map(a => a.max), names: cut.strs }; };
// vẽ 1 khung: khung vuông N, gốc chân ở (ox, oy)
// only: null = hết · 'b' = chỉ thân · 'f' = chỉ hiệu ứng (theo tên bộ phận)
const FXN = /煙|爆発|下\d\d|光|ビーム|泡|エフェクト暈|小石|火\d|炎|めらめら|盛り用|焦げ|攻撃[ｅe][ｆf]|攻撃輪|攻撃灰|エッフェクト|矢|雷/;
(window as any).frame = async (id: number, f: number, mode: number, t: number, N: number, z: number, ox: number, oy: number, only: any = null) => { const q = await (window as any).open1(id, f);
  if (!q.all) q.all = q.u.parts.slice(); q.all.forEach((p: any, i: number) => { const x = FXN.test(q.names[i]) && !/顔|手|足|加算用/.test(q.names[i]); q.u.parts[i] = !only || (only === 'f') === x ? p : null; }); if (q.cv.width !== N) q.cv.width = q.cv.height = N;
  q.u.switchMode(mode); q.u.setSize(z, z); q.u.setValue(); const x = q.cv.getContext('2d'); x.setTransform(1, 0, 0, 1, ox, oy); x.imageSmoothingQuality = 'high'; q.u.drawFrame(t); return q.cv; };

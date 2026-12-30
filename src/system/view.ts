import { day, epoch, planets, track, type Planet } from './model';
import type { Point } from '../scene/orbits';
import { PLANET_DOT_COLORS } from '../navigation/planet-colors';

const canvas = document.querySelector('canvas')!;
const ctx = canvas.getContext('2d')!;
const get = (id: string) => document.getElementById(id)!;
const input = (id: string) => get(id) as HTMLInputElement;
const ids = ['sun', ...planets] as const;
type Id = Planet | 'sun';
const palette: Record<Id, string> = {
  sun: '#ffcb68', mercury: '#cfb4a2', venus: '#ffe099', earth: '#64cfff', mars: '#ff8264',
  jupiter: '#eeba92', saturn: '#f9df97', uranus: '#76eee1', neptune: '#739cff',
};
const dotPalette: Record<Id, string> = {
  sun: PLANET_DOT_COLORS.sun, mercury: PLANET_DOT_COLORS.mercury, venus: PLANET_DOT_COLORS.venus,
  earth: PLANET_DOT_COLORS.earth, mars: PLANET_DOT_COLORS.mars, jupiter: PLANET_DOT_COLORS.jupiter,
  saturn: PLANET_DOT_COLORS.saturn, uranus: PLANET_DOT_COLORS.uranus, neptune: PLANET_DOT_COLORS.neptune,
};
const radii = [13, 3, 5, 5, 4, 10, 8, 6, 6];
const links = ids.map(id => {
  const link = document.querySelector<HTMLAnchorElement>(`[data-id="${id}"]`)!;
  link.style.setProperty('--color', palette[id]);
  link.style.setProperty('--dot-color', dotPalette[id]);
  return link;
});
const date = input('date');
const clock = document.querySelector('time')!;
const format = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'medium', timeZone: 'UTC' });
const today = () => (Date.now() - epoch) / day;
const start = (Date.UTC(2000,0,1)-epoch)/day;
const end = (Date.UTC(2051,0,1)-epoch)/day - 1;
let now = today(), playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let width = 0, height = 0, galaxy = true, zoom = 1, yaw = -0.65, tilt = 0.67;
let dirty = true;
const stars = Array.from({length: 1300}, () => [Math.random(), Math.random(), Math.random()] as const);
new ResizeObserver(() => {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const ratio = Math.min(2, devicePixelRatio);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  draw();
  dirty = true;
}).observe(canvas);

function sphere(id: Id, x: number, y: number, r: number) {
  const color = palette[id];
  const circle = (radius: number) => {
    ctx.beginPath();
    ctx.arc(x,y,radius,0,2*Math.PI);
  };
  if (id === 'sun') {
    const halo = ctx.createRadialGradient(x,y,0,x,y,6*r);
    halo.addColorStop(0,'#fff6ae');
    halo.addColorStop(.2,'#ffb54588');
    halo.addColorStop(.48,'#ff83172d');
    halo.addColorStop(1,'#ff831700');
    ctx.fillStyle = halo;
    circle(6*r);
    ctx.fill();
  }
  const shade = ctx.createRadialGradient(x-r*.28,y-r*.36,0,x,y,r);
  shade.addColorStop(0,'#fffce7');
  shade.addColorStop(.52,id === 'sun' ? '#fff1aa' : color);
  shade.addColorStop(1,id === 'sun' ? '#ffa130' : '#17223c');
  ctx.fillStyle = shade;
  circle(r);
  ctx.fill();
  if (id === 'saturn') {
    ctx.beginPath();
    ctx.ellipse(x,y,r*1.83,r*.46,-.32,0,Math.PI*2);
    ctx.strokeStyle = '#e9c991cd';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function draw() {
  const visual = input('scale').value === 'visual';
  get('warning').hidden = !visual || !galaxy;
  const unit = Math.min(width, height * 1.08) * zoom / (visual ? 11 : 73);
  const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(tilt), s = Math.sin(tilt);
  const cx = width * (galaxy ? .56 : .5), cy = height * (galaxy && width>600 ? .43 : .5);
  function project([x,y,z]: Point) {
    const across = a*x + b*y, along = a*y - b*x;
    return { x: cx+unit*across, y: cy-unit*(along*s+z*c), depth: z*s-along*c };
  }
  ctx.clearRect(0,0,width,height);
  for (const [x,y,t] of stars) {
    ctx.globalAlpha = .12+t*t*.63;
    ctx.fillStyle = '#d6e5ff';
    const size = .5+t*t*t*1.25;
    ctx.fillRect(x*width,y*height,size,size);
  }
  ctx.globalAlpha = 1;
  // Órbitas de referencia alrededor del Sol actual y estelas de igual duración para todos.
  const history = visual ? 1461 : 365.25;
  const line = (id: Id, span: number, past: boolean, segments: number) => {
    ctx.beginPath();
    for (let i=0; i<=segments; i++) {
      const p = project(track(id,now,span*i/segments,past && galaxy,visual));
      ctx.lineTo(p.x,p.y);
    }
    ctx.lineWidth = past ? 1.55 : 1;
    ctx.strokeStyle = palette[id] + (past ? 'b8' : galaxy ? '39' : '74');
    ctx.stroke();
  };
  const periods = [87.97,224.7,365.256,686.98,4332.6,10759,30687,60190];
  planets.forEach((id,i) => line(id,periods[i]!,false,144));
  if (input('trails').checked) {
    for (const id of ids) line(id,history,true,512);
    if (galaxy) {
      // Marcas trimestrales fijas en el marco galáctico, incluso cuando la cámara sigue al Sol.
      const interval = visual ? 91.3125 : 22.828125;
      ctx.fillStyle = palette.sun;
      for(let age = (now-start)%interval; age<history; age+=interval) {
        const {x,y} = project(track('sun',now,age,true,visual));
        ctx.fillRect(x-1.6,y-1.6,3.2,3.2);
      }
    }
  }
  const bodies = ids.map((id,i) => ({
    ...project(track(id,now,0,galaxy,visual)), id, name:links[i]!.textContent!,
    r:radii[i]! * (width<550 ? .78 : 1),
  })).sort((p,q)=>p.depth-q.depth);
  for (const p of bodies) sphere(p.id,p.x,p.y,p.r);
  if (!input('names').checked) return;
  ctx.font = width < 550 ? '12px system-ui' : '13px system-ui';
  ctx.textBaseline = 'middle';
  const boxes: {x:number;y:number;w:number}[] = [];
  for (const p of bodies) {
    if (p.x<0 || p.y<0 || p.x>width || p.y>height) continue;
    const w = ctx.measureText(p.name).width;
    const left = p.x > width-w-28;
    const x = left ? p.x-w-p.r-7 : p.x+p.r+7;
    let y = p.y;
    for (let i=0;i<36;i++) {
      y = p.y + Math.ceil(i/2)*(i%2 ? -17 : 17);
      if (y<12 || y>height-12) continue;
      if (boxes.some(q=>Math.abs(q.y-y)<17 && q.x<x+w+5 && x<q.x+q.w+5)) continue;
      if (bodies.some(q=>Math.abs(q.y-y)<q.r+6 && q.x+q.r>x && q.x-q.r<x+w)) continue;
      break;
    }
    boxes.push({x,y,w});
    if (y!==p.y) {
      ctx.strokeStyle = palette[p.id]+'90';
      ctx.lineWidth = .8;
      ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(left?x+w:x,y); ctx.stroke();
    }
    ctx.lineWidth=3;
    ctx.strokeStyle='#060b16';
    ctx.strokeText(p.name,x,y);
    ctx.fillStyle=palette[p.id];
    ctx.fillText(p.name,x,y);
  }
}

function play(value:boolean) {
  playing = value;
  const button = get('play');
  button.textContent = (playing ? button.dataset.pause : button.dataset.play)!;
}
play(playing);
get('play').onclick = () => { if(now>=end) now=start; play(!playing); };
get('today').onclick = () => { now=today(); dirty=true; };
date.oninput = () => { play(false); now=start+Number(date.value)*(end-start); dirty=true; };
for (const mode of ['solar','galaxy']) get(mode).onclick = () => {
  galaxy = mode==='galaxy';
  get('velocity').hidden=!galaxy;
  get('solar').setAttribute('aria-pressed',String(!galaxy));
  get('galaxy').setAttribute('aria-pressed',String(galaxy));
  dirty=true;
};
for (const id of ['names','trails','scale']) get(id).onchange = () => { dirty=true; };
function magnify(factor:number) { zoom=Math.min(80,Math.max(.4,zoom*factor)); dirty=true; }
get('plus').onclick=()=>magnify(1.4);
get('minus').onclick=()=>magnify(1/1.4);
get('reset').onclick=()=>{ yaw=-.65; tilt=.67; zoom=1; dirty=true; };
canvas.onwheel=e=>{ e.preventDefault(); magnify(Math.exp(-e.deltaY*.001)); };
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
canvas.onpointermove=e=>{
  if (!canvas.hasPointerCapture(e.pointerId)) return;
  yaw-=e.movementX*.006;
  tilt=Math.min(Math.PI/2,Math.max(-Math.PI/2,tilt+e.movementY*.006));
  dirty=true;
};

let previous = performance.now();
function frame(time:number) {
  if (playing) {
    now = Math.min(end,now+Math.min(.1,(time-previous)/1000)*Number(input('rate').value));
    if (now===end) play(false);
    dirty=true;
  }
  previous=time;
  if (dirty && width) {
    const value=format.format(epoch+now*day);
    if(clock.textContent!==value) clock.textContent=value;
    date.value=String((now-start)/(end-start));
    date.setAttribute('aria-valuetext',value);
    draw();
    dirty=false;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

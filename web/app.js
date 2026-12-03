'use strict';
const find = id => document.getElementById(id);
const canvas = find('wave');
const ctx = canvas.getContext('2d');
const slider = find('frequency');
const button = find('pause');
let phase = 0;
let last = performance.now();
let paused = false;

fetch('/app.json').then(r => r.json()).then(app => {
  find('version').textContent = 'v' + app.version;
});
slider.addEventListener('input', () => {
  find('reading').value = Number(slider.value).toFixed(1) + ' Hz';
});
find('reset').addEventListener('click', () => {
  slider.value = '1';
  slider.dispatchEvent(new Event('input'));
  phase = 0;
});
button.addEventListener('click', () => {
  paused = !paused;
  button.setAttribute('aria-pressed', String(paused));
  button.textContent = paused ? '继续' : '暂停';
});
find('quit').addEventListener('click', async () => {
  try {
    const reply = await fetch('/quit', {method: 'POST'});
    if (!reply.ok) throw new Error('quit');
    paused = true;
    for (const id of ['pause','reset','frequency','quit']) find(id).disabled = true;
    find('notice').textContent = '示例已退出，可以关闭此页。';
  } catch {
    find('notice').textContent = '未收到退出确认，请检查本地连接。';
  }
});
function draw(now) {
  if (find('quit').disabled) return;
  const frequency = Number(slider.value);
  if (!paused) phase = (phase + Math.min(now - last, 100) / 1000 * frequency) % 1;
  last = now;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w*scale) || canvas.height !== Math.round(h*scale)) {
    canvas.width = Math.round(w*scale);
    canvas.height = Math.round(h*scale);
  }
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.clearRect(0,0,w,h);
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#36425b';
  ctx.beginPath();
  for (let i=0; i<=4; i++) {
    ctx.moveTo(w*i/4,0); ctx.lineTo(w*i/4,h-20);
  }
  ctx.moveTo(0,h/2-8); ctx.lineTo(w,h/2-8); ctx.stroke();
  ctx.fillStyle = '#cadae9'; ctx.font = '12px system-ui';
  ctx.fillText('−4 s',3,h-2); ctx.fillText('0 s',w-24,h-2);
  ctx.strokeStyle = '#36b6ff'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x=0; x<w; x++) {
    const y = h/2-8 - Math.sin((phase+(x/w-1)*4*frequency)*2*Math.PI)*(h-40)*.42;
    if (x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
  }
  ctx.stroke();
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

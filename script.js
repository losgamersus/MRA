// Elementos
const v0Input = document.getElementById('v0');
const aInput = document.getElementById('a');
const tTotalInput = document.getElementById('tTotal');

const playBtn = document.getElementById('play');
const pauseBtn = document.getElementById('pause');
const resetBtn = document.getElementById('reset');

const tDisplay = document.getElementById('tDisplay');
const xDisplay = document.getElementById('xDisplay');
const vDisplay = document.getElementById('vDisplay');
const aDisplay = document.getElementById('aDisplay');

const scene = document.getElementById('scene');
const sctx = scene.getContext('2d');

const plot = document.getElementById('plot');
const pctx = plot.getContext('2d');

// Estado
let running = false;
let lastTime = null;
let t = 0;
let x = 0;
let x0 = 20;

// Reset
function resetState() {
  running = false;
  lastTime = null;
  t = 0;
  x = 0;
  clearScene();
  clearPlot();
  drawObject(0);
  updateDisplays();
}

// Conversión m → px
function mToPx(m, scale) {
  return m * scale;
}

function updateDisplays() {
  const v0 = parseFloat(v0Input.value) || 0;
  const a = parseFloat(aInput.value) || 0;

  aDisplay.textContent = a.toFixed(2);
  tDisplay.textContent = t.toFixed(2);
  xDisplay.textContent = x.toFixed(2);
  vDisplay.textContent = (v0 + a*t).toFixed(2);
}

function clearScene() {
  sctx.clearRect(0,0,scene.width,scene.height);
  sctx.fillStyle = 'rgba(255,255,255,0.03)';
  sctx.fillRect(0, scene.height - 28, scene.width, 28);
}

// Dibujar objeto
function drawObject(posMeters) {
  const tMax = Math.max(1, parseFloat(tTotalInput.value));
  const v0 = parseFloat(v0Input.value);
  const a = parseFloat(aInput.value);

  const xMax = Math.abs(v0*tMax + 0.5*a*tMax*tMax) + 1;
  const scale = (scene.width - 60) / xMax;

  const px = x0 + mToPx(posMeters, scale);

  sctx.fillStyle = 'rgba(255,255,255,0.03)';
  sctx.fillRect(10, scene.height - 28, scene.width - 20, 6);

  sctx.beginPath();
  sctx.fillStyle = '#06b6d4';
  sctx.arc(px, scene.height - 50, 12, 0, Math.PI*2);
  sctx.fill();

  sctx.fillStyle = '#cfeff5';
  sctx.font = '12px monospace';
  sctx.fillText(posMeters.toFixed(2)+' m', px - 16, scene.height - 60);

  return {scale, xMax};
}

// Plot
function clearPlot() {
  pctx.clearRect(0,0,plot.width,plot.height);

  pctx.strokeStyle = 'rgba(255,255,255,0.08)';
  pctx.lineWidth = 1;
  pctx.beginPath();
  pctx.moveTo(40,10);
  pctx.lineTo(40, plot.height - 30);
  pctx.lineTo(plot.width - 10, plot.height - 30);
  pctx.stroke();
}

function plotPoint(time, xMeters, xMaxEst, tMaxEst) {
  const left = 40, right = plot.width - 10;
  const top = 10, bottom = plot.height - 30;

  const tx = left + (time / tMaxEst) * (right - left);
  const ty = bottom - (xMeters / xMaxEst)*(bottom - top);

  pctx.fillStyle = '#06b6d4';
  pctx.beginPath();
  pctx.arc(tx, ty, 2.5, 0, Math.PI*2);
  pctx.fill();
}

// Animación
function step(timestamp) {
  if (!running) return;
  if (!lastTime) lastTime = timestamp;

  const dt = (timestamp - lastTime)/1000;
  lastTime = timestamp;

  const v0 = parseFloat(v0Input.value);
  const a = parseFloat(aInput.value);
  const tTotal = parseFloat(tTotalInput.value);

  t += dt;
  if (t > tTotal) { t = tTotal; running=false; }

  x = v0*t + 0.5*a*t*t;

  clearScene();
  const {xMax} = drawObject(x);
  updateDisplays();
  plotPoint(t, Math.abs(x), xMax, tTotal);

  if (running) requestAnimationFrame(step);
}

// Botones
playBtn.addEventListener('click', ()=>{
  if(!running){
    if(t === 0) clearPlot();
    running = true;
    lastTime = null;
    requestAnimationFrame(step);
  }
});

pauseBtn.addEventListener('click', ()=> running=false );

resetBtn.addEventListener('click', resetState);

// Actualizar al cambiar valores
[v0Input, aInput, tTotalInput].forEach(el=>{
  el.addEventListener('input', ()=> resetState());
});

// Inicializar
resetState();

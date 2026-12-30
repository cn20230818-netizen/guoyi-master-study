import { defaultLevel, levelFromStorage, levelKey, materialFor } from '../src/lib/transparency.js';

const nav = document.querySelector('nav');
const trigger = document.createElement('button');
trigger.textContent = '调光';
trigger.setAttribute('aria-label', '调光，调节玻璃通透度');
trigger.className = 'tune';
const controls = document.createElement('div');
controls.className = 'adjust';
controls.hidden = true;
controls.innerHTML = `
  <label for="level">通透度 <output for="level"></output></label>
  <input id="level" aria-label="玻璃通透度" type="range" min="0" max="100" step="1">
  <button aria-label="重置，恢复默认通透度 ${defaultLevel}%">重置</button>
  <button>完成</button>`;
nav.append(trigger, controls);

const input = controls.querySelector('input');
const [reset, done] = controls.querySelectorAll('button');
const output = controls.querySelector('output');
const reduced = window.matchMedia('(prefers-reduced-transparency: reduce)');

function render(level) {
  const { alpha, blur } = materialFor(level);
  document.documentElement.style.setProperty('--alpha', String(alpha));
  document.documentElement.style.setProperty('--blur', blur + 'px');
  input.value = String(level);
  output.value = level + '%';
  input.setAttribute('aria-valuetext', output.value);
}

function restore() {
  try {
    render(levelFromStorage(localStorage.getItem(levelKey)));
  } catch {
    render(defaultLevel);
  }
}

function edit(open) {
  nav.classList.toggle('editing', open);
  controls.hidden = !open;
  (open ? input : trigger).focus({ preventScroll: true });
}

function save(value) {
  render(value);
  try {
    localStorage.setItem(levelKey, String(value));
  } catch {
    controls.querySelector('label').firstChild.textContent = '仅本次 ';
  }
}

trigger.onclick = () => edit(true);
reset.onclick = () => save(defaultLevel);
done.onclick = () => edit(false);
input.oninput = () => save(Number(input.value));
controls.onkeydown = (event) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    edit(false);
  }
};
window.addEventListener('storage', (event) => {
  if (event.key === levelKey || event.key === null) render(levelFromStorage(event.newValue));
});
reduced.addEventListener?.('change', () => {
  if (reduced.matches) edit(false);
});
window.addEventListener('pageshow', (event) => {
  if (event.persisted) restore();
});
restore();

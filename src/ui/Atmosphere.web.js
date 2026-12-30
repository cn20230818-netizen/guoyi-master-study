import { useEffect, useRef } from 'react';
import { Cloud } from './Ornaments';
import './murals.css';

const tau = 2 * Math.PI;
const petals = new Set(['pipa', 'ensemble', 'blossoms', 'lotus', 'deer', 'lantern']);

// Coordinates refer to a 550 x 275 study of each picture. A point of light
// follows a gilded halo or cloud edge, without stretching the painted figures.
const goldLeaf = {
  pipa: [[290, 50, 43]],
  lotus: [[322, 52, 56]],
  ensemble: [
    [377, 46, 31],
    [476, 120, 30],
  ],
  blossoms: [[336, 54, 54]],
  flute: [[367, 59, 62]],
  drum: [[353, 65, 66]],
  chart: [
    [377, 103, 99],
    [377, 103, 66],
  ],
  rosette: [
    [381, 135, 105],
    [381, 135, 52],
  ],
  dawn: [[394, 109, 62]],
  cranes: [[368, 108, 86]],
};

function illuminate(context, scene, time, width, height) {
  const rings = goldLeaf[scene];
  if (!rings) return;
  context.save();
  context.scale(width / 550, height / 275);
  context.globalCompositeOperation = 'lighter';
  for (const [i, [x, y, r]] of rings.entries()) {
    const a = Math.PI * (1.02 + i * 0.4) + Math.sin(time * 0.33 + i) * 0.85;
    const px = x + r * Math.cos(a),
      py = y + r * Math.sin(a);
    const glow = context.createRadialGradient(px, py, 0, px, py, 16);
    glow.addColorStop(0, '#ffe1a97d');
    glow.addColorStop(0.23, '#feb15147');
    glow.addColorStop(1, '#da792100');
    context.fillStyle = glow;
    context.fillRect(px - 16, py - 16, 32, 32);
    context.beginPath();
    context.arc(x, y, r, a - 0.56, a + 0.56);
    context.lineWidth = 0.8;
    context.strokeStyle = glow;
    context.stroke();
  }
  context.restore();
}

// Animate independent flecks and petals in a shared wind field. The painting stays intact.
function animate(canvas, scene) {
  const context = canvas.getContext('2d');
  if (!context) return;
  let width = 0,
    height = 0,
    last = 0,
    elapsed = 0,
    frame;
  let visible = true;
  const prefix = scene.charCodeAt(0);
  const particles = Array.from({ length: 46 }, (_, i) => ({
    x: (i * 0.618 + 0.16) % 1,
    y: ((i * 17 + prefix) % 47) / 47,
    phase: (i * 2.4) % tau,
    depth: 0.4 + (i % 7) / 10,
    petal: petals.has(scene) && i % 7 === 0,
    star: i % (scene === 'chart' ? 3 : 6) === 1,
  }));
  function resize() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.offsetWidth;
    height = canvas.offsetHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function draw(time) {
    frame = requestAnimationFrame(draw);
    if (time - last < 31 || !width || !height) return;
    elapsed += Math.min(64, time - last) / 1000;
    last = time;
    context.clearRect(0, 0, width, height);
    illuminate(context, scene, elapsed, width, height);
    const wind = Math.sin(elapsed * 0.53) * 11;
    const size = Math.min(1.38, Math.max(0.75, width / 840));
    for (const p of particles) {
      const phase = p.phase + elapsed * (0.65 + p.depth);
      const dx = elapsed * p.depth * (p.petal ? 23 : 6);
      const dy = elapsed * p.depth * (p.petal ? 19 : -4);
      const x = (((p.x * width - dx + wind * p.depth + 14 * Math.sin(phase * 0.53)) % width) + width) % width;
      const y = (((p.y * height + dy + 6 * Math.cos(phase)) % height) + height) % height;
      const edge = Math.min(1, x / 26, y / 22, (width - x) / 26, (height - y) / 22);
      const brightness = 0.66 + 0.32 * Math.sin(phase);
      const radius = size * (0.5 + p.depth);
      context.save();
      context.translate(x, y);
      context.globalAlpha = edge * brightness;
      context.scale(radius, radius);
      if (p.petal) {
        context.rotate(phase * 0.7 + 0.8 * Math.cos(phase));
        context.scale(1, Math.cos(phase * 0.91));
        context.fillStyle = '#f4b18a';
        context.strokeStyle = '#ffe1b4';
        context.lineWidth = 0.6;
        context.beginPath();
        context.moveTo(-6, 0);
        context.bezierCurveTo(-3, -3, 3, -4, 6, -1);
        context.quadraticCurveTo(2, 4, -6, 0);
        context.fill();
        context.stroke();
      } else {
        context.fillStyle = '#ffdf91';
        context.shadowColor = '#ffbb4d';
        context.shadowBlur = p.star ? 8 : 3;
        context.beginPath();
        context.arc(0, 0, 1.05, 0, tau);
        context.fill();
        if (p.star) {
          const r = 5 * brightness;
          context.beginPath();
          context.moveTo(0, -r);
          for (let j = 0; j < 4; j++) {
            context.rotate(Math.PI / 2);
            context.quadraticCurveTo(0, 0, 0, -r);
          }
          context.fillStyle = '#fff2c3';
          context.fill();
        }
      }
      context.restore();
    }
  }

  function schedule() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  const observer = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  resize();
  observer.observe(canvas);
  visibility.observe(canvas);
  document.addEventListener('visibilitychange', schedule);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    visibility.disconnect();
    document.removeEventListener('visibilitychange', schedule);
  };
}

export default function Atmosphere({ scene, moving }) {
  const canvas = useRef(null);
  useEffect(() => {
    if (moving) return animate(canvas.current, scene);
  }, [moving, scene]);
  if (!moving) return null;
  return (
    <div aria-hidden="true" className="cloudscape">
      <div className="wind near">
        <Cloud filled />
      </div>
      <div className="wind far">
        <Cloud flip />
      </div>
      <div className="light" />
      <canvas ref={canvas} />
    </div>
  );
}

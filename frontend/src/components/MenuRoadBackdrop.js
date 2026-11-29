const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const mix = (a, b, t) => a.map((value, index) => Math.round(value + (b[index] - value) * t));

export function mountMenuRoadBackdrop(root) {
  const canvas = root.querySelector('[data-menu-road]');
  const title = root.querySelector('[data-menu-title]');
  const firstLine = title?.querySelector('.menu-title__line--first');
  const secondLine = title?.querySelector('.menu-title__line--second');
  const car = root.querySelector('[data-menu-car]');
  const context = canvas?.getContext('2d');
  if (!canvas || !context || !title || !car) return () => {};

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let horizon = 0;
  let centerX = 0;
  let pointerX = 0;
  let pointerY = 0;
  let titleX = 0;
  let titleY = 0;
  let steer = 0;
  let targetSteer = 0;
  let distance = 0;
  let curveTime = 0;
  let lastTime = performance.now();
  let raf = 0;
  let disposed = false;

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    horizon = height * 0.52;
    centerX = width * 0.5;
  };
  const onPointerMove = (event) => {
    pointerX = (event.clientX / Math.max(1, width) - 0.5) * 2;
    pointerY = (event.clientY / Math.max(1, height) - 0.5) * 2;
    if (event.target.closest('.menu-panel button, .menu-mode, dialog')) return;
    targetSteer = clamp((event.clientX / Math.max(1, width) - 0.5) * 2.4, -1, 1);
  };
  const onKeyDown = (event) => {
    if (event.target.matches('input,select,textarea,button') || root.querySelector('dialog[open]')) return;
    if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') targetSteer = -1;
    if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') targetSteer = 1;
    if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') car.classList.add('is-braking');
  };
  const onKeyUp = (event) => {
    if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(event.key)) targetSteer = 0;
    if (['ArrowDown', 's', 'S'].includes(event.key)) car.classList.remove('is-braking');
  };
  const extrude = (element, start, end, dx, dy) => {
    let shadows = '';
    for (let index = 1; index <= 16; index += 1) {
      shadows += `${(dx * index).toFixed(1)}px ${(dy * index).toFixed(1)}px 0 rgb(${mix(start, end, index / 16)}),`;
    }
    element.style.textShadow = `${shadows}${(dx * 16).toFixed(1)}px ${(dy * 16 + 14).toFixed(1)}px 22px rgb(0 0 0 / 60%)`;
  };
  const drawRoad = () => {
    const sky = context.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#0f2a33');
    sky.addColorStop(0.6, '#1f4a4f');
    sky.addColorStop(1, '#b8864f');
    context.fillStyle = sky;
    context.fillRect(0, 0, width, horizon + 2);

    const sunX = centerX - steer * 40 - Math.sin(curveTime) * 60;
    const sun = context.createRadialGradient(sunX, horizon - 40, 0, sunX, horizon - 40, 150);
    sun.addColorStop(0, '#ffd98a');
    sun.addColorStop(0.5, '#f0a24a');
    sun.addColorStop(1, 'rgb(240 162 74 / 0%)');
    context.fillStyle = sun;
    context.fillRect(sunX - 160, horizon - 200, 320, 320);

    const hillOffset = curveTime * 300 + steer * 80;
    context.fillStyle = '#2b3a36';
    context.beginPath();
    context.moveTo(0, horizon);
    for (let x = 0; x <= width + 20; x += 20) {
      context.lineTo(x, horizon - 24 - 20 * Math.sin((x + hillOffset) * 0.008) - 12 * Math.sin((x + hillOffset) * 0.023));
    }
    context.lineTo(width, horizon);
    context.fill();

    const roadCurve = Math.sin(curveTime) * 0.7;
    for (let y = Math.ceil(horizon); y < height; y += 1) {
      const depth = (y - horizon) / (height - horizon);
      const dash = Math.floor((1 / depth) * 1.6 + distance) & 1;
      const roadX = centerX + roadCurve * (1 - depth) ** 2 * width * 0.45 - steer * depth * width * 0.3;
      const halfWidth = depth * width * 0.36;
      context.fillStyle = dash ? '#2f423b' : '#33473f';
      context.fillRect(0, y, width, 1.5);
      context.fillStyle = dash ? '#f4f1e8' : '#c9c4b8';
      context.fillRect(roadX - halfWidth * 1.1, y, halfWidth * 2.2, 1.5);
      context.fillStyle = dash ? '#222a30' : '#262e35';
      context.fillRect(roadX - halfWidth, y, halfWidth * 2, 1.5);
      context.fillStyle = '#f4f1e8';
      context.fillRect(roadX - halfWidth * 0.94, y, halfWidth * 0.025, 1.5);
      context.fillRect(roadX + halfWidth * 0.915, y, halfWidth * 0.025, 1.5);
      if (dash) {
        context.fillStyle = '#ffc72c';
        context.fillRect(roadX - halfWidth * 0.02, y, halfWidth * 0.04, 1.5);
      }
    }
    const horizonFade = context.createLinearGradient(0, horizon, 0, horizon + height * 0.14);
    horizonFade.addColorStop(0, 'rgb(184 134 79 / 55%)');
    horizonFade.addColorStop(1, 'rgb(184 134 79 / 0%)');
    context.fillStyle = horizonFade;
    context.fillRect(0, horizon, width, height * 0.14);
  };

  const frame = (time) => {
    if (disposed) return;
    const delta = Math.min(0.05, (time - lastTime) / 1000);
    lastTime = time;
    steer += (targetSteer - steer) * Math.min(1, delta * 5);
    if (!reducedMotion) {
      distance += delta * 0.4;
      curveTime += delta * 0.012;
    }
    drawRoad();
    const tiltX = clamp(pointerX + steer * 0.6, -1, 1);
    titleX += (tiltX - titleX) * Math.min(1, delta * 6);
    titleY += (pointerY - titleY) * Math.min(1, delta * 6);
    title.style.transform = `perspective(1000px) rotateX(${(-titleY * 9).toFixed(2)}deg) rotateY(${(titleX * 13).toFixed(2)}deg)`;
    extrude(firstLine, [120, 136, 146], [28, 36, 42], 0.55 - titleX * 1.1, 1 - titleY * 0.8);
    extrude(secondLine, [214, 160, 16], [110, 78, 0], 0.55 - titleX * 1.1, 1 - titleY * 0.8);
    const carWidth = car.getBoundingClientRect().width;
    const bob = reducedMotion ? 0 : Math.sin(time / 70) * 0.2;
    car.style.transform = `translate(${centerX - carWidth / 2 + steer * width * 0.05}px, ${bob}px) rotate(${steer * 5}deg)`;
    raf = window.requestAnimationFrame(frame);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  raf = window.requestAnimationFrame(frame);

  return () => {
    if (disposed) return;
    disposed = true;
    window.cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  };
}

// 3D and motion. Three.js is loaded on demand so the rest of the site stays
// light, and every scene degrades to a still image when WebGL or motion is
// unavailable.

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => window.matchMedia('(max-width: 860px)').matches;

let THREE = null;
async function loadThree() {
  if (THREE) return THREE;
  THREE = await import('/assets/vendor/three.module.js');
  return THREE;
}

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch { return false; }
}

/* ---------------------------------------------------------------- hero scene
   A brushed-metal H monogram turning slowly above a dust field, lit by two
   moving point lights. Mouse moves the camera a few degrees. */
export async function mountHeroScene(canvas, opts = {}) {
  if (!canvas || reduceMotion() || !webglOK()) return null;
  const T = await loadThree();
  const renderer = new T.WebGLRenderer({ canvas, antialias: !isMobile(), alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile() ? 1.4 : 2));

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.2, 7.2);

  const group = new T.Group();
  scene.add(group);

  // Extruded H monogram
  const shape = new T.Shape();
  const w = 0.62, h = 2.5, bar = 0.34, thick = 0.52;
  shape.moveTo(-w - bar / 2, h / 2);
  shape.lineTo(-w + bar / 2, h / 2);
  shape.lineTo(-w + bar / 2, bar / 2);
  shape.lineTo(w - bar / 2, bar / 2);
  shape.lineTo(w - bar / 2, h / 2);
  shape.lineTo(w + bar / 2, h / 2);
  shape.lineTo(w + bar / 2, -h / 2);
  shape.lineTo(w - bar / 2, -h / 2);
  shape.lineTo(w - bar / 2, -bar / 2);
  shape.lineTo(-w + bar / 2, -bar / 2);
  shape.lineTo(-w + bar / 2, -h / 2);
  shape.lineTo(-w - bar / 2, -h / 2);
  shape.closePath();

  const geo = new T.ExtrudeGeometry(shape, {
    depth: thick, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.045, bevelSegments: 3, curveSegments: 4,
  });
  geo.center();
  const mat = new T.MeshStandardMaterial({
    color: 0xbfc0c0, metalness: 0.96, roughness: 0.24, envMapIntensity: 1.1,
  });
  const mono = new T.Mesh(geo, mat);
  mono.scale.setScalar(opts.scale || 1);
  group.add(mono);

  // thin ring behind the monogram
  const ring = new T.Mesh(
    new T.TorusGeometry(2.35, 0.008, 8, 128),
    new T.MeshStandardMaterial({ color: 0xc8bba8, metalness: 0.9, roughness: 0.35, transparent: true, opacity: 0.6 }),
  );
  group.add(ring);

  // dust field
  const count = isMobile() ? 260 : 700;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 16;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 9 - 1;
  }
  const dustGeo = new T.BufferGeometry();
  dustGeo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const dust = new T.Points(dustGeo, new T.PointsMaterial({ color: 0xe8e2d4, size: 0.022, transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(dust);

  scene.add(new T.AmbientLight(0xffffff, 0.55));
  const key = new T.DirectionalLight(0xfff4e2, 2.1); key.position.set(3, 4, 5); scene.add(key);
  const rim = new T.PointLight(0x9fb4c9, 26, 18); rim.position.set(-4, -1, 3); scene.add(rim);
  const warm = new T.PointLight(0xc8bba8, 18, 18); warm.position.set(4, -2, -3); scene.add(warm);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    pointer.tx = nx * 0.22; pointer.ty = ny * 0.16;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const w2 = Math.max(1, r.width), h2 = Math.max(1, r.height);
    renderer.setSize(w2, h2, false);
    camera.aspect = w2 / h2;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize); ro.observe(canvas);

  let raf = 0, running = true, t0 = performance.now();
  const loop = (now) => {
    if (!running) return;
    const t = (now - t0) / 1000;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    group.rotation.y = Math.sin(t * 0.24) * 0.55 + pointer.x;
    group.rotation.x = Math.sin(t * 0.18) * 0.08 - pointer.y * 0.5;
    group.position.y = Math.sin(t * 0.5) * 0.06;
    dust.rotation.y = t * 0.02 + pointer.x * 0.1;
    dust.position.y = Math.sin(t * 0.3) * 0.12;
    rim.position.x = -4 + Math.sin(t * 0.4) * 1.6;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  const io = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !running) { running = true; raf = requestAnimationFrame(loop); }
    else if (!entry.isIntersecting) { running = false; cancelAnimationFrame(raf); }
  }, { threshold: 0.02 });
  io.observe(canvas);

  return {
    destroy() {
      running = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', onMove);
      geo.dispose(); mat.dispose(); renderer.dispose();
    },
  };
}

/* ------------------------------------------------------- monogram medallion
   A small 3D coin used on the About page and the members page. */
export async function mountMonogramCoin(canvas) {
  if (!canvas || reduceMotion() || !webglOK()) return null;
  const T = await loadThree();
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 0, 6.4);

  const grp = new T.Group();
  scene.add(grp);
  const disc = new T.Mesh(
    new T.CylinderGeometry(2.05, 2.05, 0.22, 96),
    new T.MeshStandardMaterial({ color: 0x1b1b1b, metalness: 0.7, roughness: 0.42 }),
  );
  disc.rotation.x = Math.PI / 2;
  grp.add(disc);
  const edge = new T.Mesh(
    new T.TorusGeometry(2.06, 0.03, 8, 120),
    new T.MeshStandardMaterial({ color: 0xc8bba8, metalness: 0.95, roughness: 0.2 }),
  );
  grp.add(edge);

  const barMat = new T.MeshStandardMaterial({ color: 0xd8d4c9, metalness: 1, roughness: 0.18 });
  const vL = new T.Mesh(new T.BoxGeometry(0.16, 1.9, 0.14), barMat); vL.position.set(-0.52, 0, 0.19);
  const vR = vL.clone(); vR.position.x = 0.52;
  const bar = new T.Mesh(new T.BoxGeometry(1.2, 0.15, 0.14), barMat); bar.position.set(0, 0, 0.19);
  grp.add(vL, vR, bar);

  scene.add(new T.AmbientLight(0xffffff, 0.7));
  const l1 = new T.DirectionalLight(0xfff6e6, 2.4); l1.position.set(3, 3, 4); scene.add(l1);
  const l2 = new T.PointLight(0x9fb4c9, 18, 14); l2.position.set(-3, -2, 3); scene.add(l2);

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false);
    camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize); ro.observe(canvas);

  let raf = 0, running = true;
  const loop = (now) => {
    if (!running) return;
    const t = now / 1000;
    grp.rotation.y = Math.sin(t * 0.5) * 0.7;
    grp.rotation.x = Math.sin(t * 0.3) * 0.12;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return { destroy() { running = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); } };
}

/* ------------------------------------------------------------- card tilt
   The photograph sits on a real 3D plane: garment at 0, the tag in front, the
   shadow behind. Pointer on a desktop, finger on a phone. Transform only, no
   WebGL, and nothing runs while the tile is off screen. */
export function enableTilt(root = document) {
  const tiles = [...root.querySelectorAll('[data-tilt]:not([data-tilt-bound])')];
  if (!tiles.length || reduceMotion()) return;
  const bind = (el) => {
    el.dataset.tiltBound = '1';
    const plane = el.querySelector('.p3d__plane');
    if (!plane) return;
    let frame = 0;
    const move = (e) => {
      if (e.pointerType === 'touch' && e.buttons === 0) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) - 0.5;
        const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) - 0.5;
        plane.style.transform = `rotateY(${px * 5}deg) rotateX(${-py * 4}deg)`;
        el.style.setProperty('--tx', (-px * 12).toFixed(1));
        el.style.setProperty('--ty', (-py * 9).toFixed(1));
        el.style.setProperty('--mx', `${(px + 0.5) * 100}%`);
        el.style.setProperty('--my', `${(py + 0.5) * 100}%`);
      });
    };
    const leave = () => { cancelAnimationFrame(frame); plane.style.transform = ''; };
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave);
    el.addEventListener('pointerup', leave);
    el.dataset.tiltUnbind = '1';
  };
  const unbind = (el) => {
    if (el.dataset.tiltUnbind !== '1') return;
    el.style.removeProperty('--mx'); el.style.removeProperty('--my');
    const plane = el.querySelector('.p3d__plane');
    if (plane) plane.style.transform = '';
    delete el.dataset.tiltUnbind;
  };
  if (!('IntersectionObserver' in window)) { tiles.forEach(bind); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => (entry.isIntersecting ? bind(entry.target) : unbind(entry.target)));
  }, { rootMargin: '120px' });
  tiles.forEach((el) => io.observe(el));
}

/* ------------------------------------------- product page: 3D photograph card
   One image on a card he can drag. It leans, the shadow moves with it, and it
   settles back flat when he lets go. Transform and shadow only. */
export function mountPdp3d(el) {
  if (!el) return;
  const plane = el.querySelector('.pdp3d__plane');
  const shadow = el.querySelector('.pdp3d__shadow');
  const hint = el.querySelector('.pdp3d__hint');
  if (!plane) return;
  let rotY = 0, rotX = 0, dragging = false, lastX = 0, lastY = 0, moved = 0;
  const apply = (settle) => {
    plane.style.transition = settle ? 'transform .7s cubic-bezier(.22,1,.36,1)' : 'none';
    plane.style.transform = `rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
    if (shadow) {
      shadow.style.transition = settle ? 'transform .7s cubic-bezier(.22,1,.36,1), opacity .7s' : 'none';
      shadow.style.transform = `translateX(${(-rotY * 0.5).toFixed(1)}px) scaleX(${(1 - Math.abs(rotY) / 90).toFixed(3)})`;
      shadow.style.opacity = String(0.5 - Math.abs(rotY) / 140);
    }
  };
  if (reduceMotion()) { apply(true); return; }
  el.addEventListener('pointerdown', (e) => {
    dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
    el.setPointerCapture?.(e.pointerId);
    el.classList.add('is-dragging');
    if (hint) hint.classList.add('is-off');
  });
  el.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    moved += Math.abs(dx) + Math.abs(dy);
    lastX = e.clientX; lastY = e.clientY;
    rotY = Math.max(-30, Math.min(30, rotY + dx * 0.35));
    rotX = Math.max(-16, Math.min(16, rotX - dy * 0.2));
    apply(false);
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    el.classList.remove('is-dragging');
    rotY = 0; rotX = 0;
    apply(true);
  };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('pointerleave', release);
  el.setAttribute('tabindex', '0');
  el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { rotY = Math.max(-30, rotY - 12); apply(true); }
    if (e.key === 'ArrowRight') { rotY = Math.min(30, rotY + 12); apply(true); }
    if (e.key === 'Escape') { rotY = 0; rotX = 0; apply(true); }
  });
  apply(true);
}

/* ---------------------------------------------------- product 3D viewer
   The stand-alone 3D section: drag (or arrow keys) to swing the photograph in
   space. No model assets are needed, so it always has an image to fall back to. */
export function mountProductViewer(el, imgSrc) {
  if (!el) return;
  el.innerHTML = `<div class="viewer3d" tabindex="0" role="img" aria-label="3D product presentation">
      <div class="viewer3d__stage"><img src="${imgSrc}" alt=""></div>
      <div class="viewer3d__floor"></div>
      <div class="viewer3d__hint">${document.documentElement.lang === 'ar' ? 'اسحب لتدوير القطعة' : 'Drag to rotate'}</div>
    </div>`;
  const stage = el.querySelector('.viewer3d__stage');
  let rotY = 0, rotX = 0, dragging = false, lastX = 0, lastY = 0;
  const apply = () => { stage.style.transform = `rotateY(${rotY}deg) rotateX(${rotX}deg)`; };
  const down = (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; stage.style.transition = 'none'; };
  const move = (e) => {
    if (!dragging) return;
    rotY += (e.clientX - lastX) * 0.6;
    rotX = Math.max(-22, Math.min(22, rotX - (e.clientY - lastY) * 0.3));
    lastX = e.clientX; lastY = e.clientY; apply();
  };
  const up = () => { dragging = false; stage.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)'; rotY = Math.round(rotY / 30) * 30; rotX = 0; apply(); };
  el.querySelector('.viewer3d').addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  el.querySelector('.viewer3d').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { rotY -= 20; apply(); }
    if (e.key === 'ArrowRight') { rotY += 20; apply(); }
  });
  apply();
}

/* -------------------------------------------------------- scroll reveals */
export function enableReveals(root = document) {
  const items = root.querySelectorAll('[data-reveal]:not(.is-in)');
  if (!items.length) return;
  if (reduceMotion()) { items.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const delay = Number(entry.target.dataset.revealDelay || 0);
        setTimeout(() => entry.target.classList.add('is-in'), delay);
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  items.forEach((el) => io.observe(el));
  // safety net: anything already on screen becomes visible even if the
  // observer never fires (old browsers, odd viewport, restored scroll).
  setTimeout(() => {
    items.forEach((el) => {
      if (!el.classList.contains('is-in')) {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.1 && r.bottom > -200) el.classList.add('is-in');
      }
    });
  }, 900);
}

/* --------------------------------------------- horizontal collection drag */
export function enableRailDrag(root = document) {
  root.querySelectorAll('.rail').forEach((rail) => {
    if (rail.dataset.drag) return;
    rail.dataset.drag = '1';
    let down = false, sx = 0, sl = 0;
    rail.addEventListener('pointerdown', (e) => { down = true; sx = e.clientX; sl = rail.scrollLeft; });
    rail.addEventListener('pointermove', (e) => { if (down) rail.scrollLeft = sl - (e.clientX - sx); });
    ['pointerup', 'pointerleave'].forEach((ev) => rail.addEventListener(ev, () => { down = false; }));
  });
}

/* -------------------------------------------------- animated page counter */
export function countUp(el, to, ms = 1200) {
  if (!el) return;
  if (reduceMotion()) { el.textContent = to; return; }
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - start) / ms);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------------------------------------------------------- zoom lightbox */
export function mountZoom(root) {
  const targets = root.querySelectorAll('[data-zoom]');
  if (!targets.length) return;
  let overlay = null;
  let ac = null;
  const close = () => {
    if (!overlay) return;
    ac?.abort();
    overlay.remove();
    overlay = null;
    ac = null;
    document.body.style.overflow = '';
  };
  const open = (src, alt) => {
    close();
    ac = new AbortController();
    overlay = document.createElement('div');
    overlay.className = 'zoom';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `<button class="zoom__close" type="button" aria-label="Close">${'×'}</button>
      <div class="zoom__stage"><img src="${src}" alt="${alt || ''}" draggable="false"></div>
      <div class="zoom__bar"><span class="zoom__hint">${document.documentElement.lang === 'ar' ? 'اسحب للتحريك · عجلة الماوس أو إصبعين للتكبير · دبل تاتش للإرجاع' : 'Drag to move · scroll or pinch to zoom · double tap to reset'}</span><button class="zoom__reset" type="button">100%</button></div>`;
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    const img = overlay.querySelector('img');
    const resetBtn = overlay.querySelector('.zoom__reset');
    let scale = 1, tx = 0, ty = 0;
    const apply = () => {
      img.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
      resetBtn.textContent = Math.round(scale * 100) + '%';
    };
    const zoomAt = (factor) => { scale = Math.min(4, Math.max(1, scale * factor)); if (scale === 1) { tx = 0; ty = 0; } apply(); };
    overlay.querySelector('.zoom__close').addEventListener('click', close, { signal: ac.signal });
    resetBtn.addEventListener('click', () => { scale = 1; tx = 0; ty = 0; apply(); }, { signal: ac.signal });
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); }, { signal: ac.signal });
    overlay.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.18 : 0.85); }, { passive: false, signal: ac.signal });
    let drag = null;
    img.addEventListener('pointerdown', (e) => { drag = { x: e.clientX - tx, y: e.clientY - ty }; img.setPointerCapture(e.pointerId); img.classList.add('is-drag'); }, { signal: ac.signal });
    img.addEventListener('pointermove', (e) => { if (!drag) return; tx = e.clientX - drag.x; ty = e.clientY - drag.y; apply(); }, { signal: ac.signal });
    img.addEventListener('pointerup', () => { drag = null; img.classList.remove('is-drag'); }, { signal: ac.signal });
    img.addEventListener('dblclick', () => { if (scale > 1) { scale = 1; tx = 0; ty = 0; } else { scale = 2; } apply(); }, { signal: ac.signal });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === '+' || e.key === '=') zoomAt(1.25);
      else if (e.key === '-') zoomAt(0.8);
    }, { signal: ac.signal });
    apply();
  };
  targets.forEach((el) => el.addEventListener('click', () => open(el.dataset.zoom, el.dataset.zoomAlt)));
}

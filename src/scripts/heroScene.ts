/**
 * صحنهٔ سه‌بعدی محیطیِ سبک برای بخش قهرمان.
 * ذرات نرمِ «دانش» + چند حجم شناور با رنگ‌های برند.
 * بارگذاری تنبل، محدودسازی DPR، توقف در خارج از دید و احترام به کاهش حرکت.
 */
import * as THREE from 'three';

export function mountHeroScene(canvas: HTMLCanvasElement) {
  const parent = canvas.parentElement as HTMLElement;
  let width = parent.clientWidth;
  let height = parent.clientHeight;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
  renderer.setSize(width, height, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
  camera.position.z = 14;

  const group = new THREE.Group();
  scene.add(group);

  /* ذرات نرم */
  const COUNT = 90;
  const positions = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 26;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.14,
    color: new THREE.Color('#94a3b8'),
    transparent: true,
    opacity: 0.6,
    sizeAttenuation: true,
    depthWrite: false,
  });
  const points = new THREE.Points(pGeo, pMat);
  group.add(points);

  /* چند حجم شناور با رنگ برند */
  const brandColors = ['#f2c14e', '#3b82f6', '#14b8a6', '#a16207'];
  const shapes: THREE.Mesh[] = [];
  const geometries = [
    new THREE.IcosahedronGeometry(0.9, 0),
    new THREE.TorusGeometry(0.7, 0.26, 12, 24),
    new THREE.OctahedronGeometry(0.95, 0),
    new THREE.DodecahedronGeometry(0.85, 0),
  ];
  for (let i = 0; i < 6; i++) {
    const geo = geometries[i % geometries.length];
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(brandColors[i % brandColors.length]),
      roughness: 0.35,
      metalness: 0.1,
      transparent: true,
      opacity: 0.82,
      flatShading: true,
    });
    const mesh = new THREE.Mesh(geo, mat);
    // اجسام به سمت چپ (ناحیهٔ ترکیب مداری در RTL) گرایش دارند تا دور هستهٔ «کلاسِ متصل» شناور شوند
    mesh.position.set(
      -(Math.random() * 7.5 + 0.5),
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 6 - 2,
    );
    const s = 0.5 + Math.random() * 0.7;
    mesh.scale.setScalar(s);
    mesh.userData = {
      rx: (Math.random() - 0.5) * 0.004,
      ry: (Math.random() - 0.5) * 0.005,
      floatSpeed: 0.4 + Math.random() * 0.5,
      floatOffset: Math.random() * Math.PI * 2,
      baseY: mesh.position.y,
    };
    shapes.push(mesh);
    group.add(mesh);
  }

  /* نور */
  scene.add(new THREE.AmbientLight(0xffffff, 0.85));
  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(4, 6, 8);
  scene.add(key);
  const gold = new THREE.PointLight(0xf2c14e, 0.8, 40);
  gold.position.set(-8, 4, 6);
  scene.add(gold);

  /* تعامل ماوس */
  let mx = 0, my = 0;
  const onMove = (e: MouseEvent) => {
    mx = (e.clientX / window.innerWidth - 0.5);
    my = (e.clientY / window.innerHeight - 0.5);
  };
  window.addEventListener('mousemove', onMove, { passive: true });

  /* حلقهٔ رندر با توقف در خارج از دید */
  const clock = new THREE.Clock();
  let running = true;
  let frame = 0;

  const io = new IntersectionObserver(
    ([entry]) => {
      running = entry.isIntersecting;
      if (running) tick();
    },
    { threshold: 0 },
  );
  io.observe(parent);

  function tick() {
    if (!running) return;
    frame = requestAnimationFrame(tick);
    const t = clock.getElapsedTime();

    group.rotation.y += 0.0009;
    points.rotation.y -= 0.0004;

    group.rotation.x += (my * 0.25 - group.rotation.x) * 0.03;
    group.rotation.y += (mx * 0.25 - (group.rotation.y % (Math.PI * 2))) * 0.0008;

    shapes.forEach((m) => {
      m.rotation.x += m.userData.rx;
      m.rotation.y += m.userData.ry;
      m.position.y = m.userData.baseY + Math.sin(t * m.userData.floatSpeed + m.userData.floatOffset) * 0.5;
    });

    renderer.render(scene, camera);
  }
  tick();

  /* تغییر اندازه */
  const onResize = () => {
    width = parent.clientWidth;
    height = parent.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  window.addEventListener('resize', onResize, { passive: true });

  /* آماده‌سازی نمایان‌شدن نرم */
  canvas.setAttribute('data-ready', '');

  /* پاک‌سازی هنگام ترک صفحه */
  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(frame);
    running = false;
    io.disconnect();
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('resize', onResize);
    renderer.dispose();
    pGeo.dispose();
    pMat.dispose();
    geometries.forEach((g) => g.dispose());
    shapes.forEach((m) => (m.material as THREE.Material).dispose());
  });
}

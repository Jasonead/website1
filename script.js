const canvas = document.getElementById('webgl-bg');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
camera.position.z = 4;

const geometry = new THREE.IcosahedronGeometry(1, 1);
const material = new THREE.MeshStandardMaterial({
  color: 0x67e8f9,
  emissive: 0x150d2e,
  roughness: 0.2,
  metalness: 0.75,
  wireframe: false,
});
const orb = new THREE.Mesh(geometry, material);
scene.add(orb);

const ambient = new THREE.AmbientLight(0xffffff, 0.6);
const point = new THREE.PointLight(0xa78bfa, 1.5);
point.position.set(2, 2, 3);
scene.add(ambient, point);

const pointer = { x: 0, y: 0, shift: 0 };
window.addEventListener('mousemove', (e) => {
  pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
  pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const animate = () => {
  orb.rotation.x += 0.003;
  orb.rotation.y += 0.004;
  orb.position.x += (pointer.x * 0.8 - orb.position.x) * 0.05;
  orb.position.y += (-pointer.y * 0.6 - orb.position.y) * 0.05;
  material.emissiveIntensity = 0.35 + pointer.shift * 0.08;
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
};
animate();

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.fromTo(el, { y: 38, opacity: 0 }, {
      y: 0,
      opacity: 1,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 82%' }
    });
  });

  gsap.to(orb.rotation, {
    x: Math.PI * 2,
    scrollTrigger: {
      trigger: '#problem',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  });
}

for (const card of document.querySelectorAll('.tilt-card')) {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${py * -8}deg) rotateY(${px * 12}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
  });
}

for (const feature of document.querySelectorAll('.feature-card')) {
  feature.addEventListener('mouseenter', () => {
    pointer.shift = Number(feature.dataset.shift || 0);
    material.color.setHSL(0.52 + pointer.shift * 0.02, 0.85, 0.58);
  });
}

const countdownEl = document.getElementById('countdown');
let remaining = 86399;
setInterval(() => {
  remaining = Math.max(0, remaining - 1);
  const h = String(Math.floor(remaining / 3600)).padStart(2, '0');
  const m = String(Math.floor((remaining % 3600) / 60)).padStart(2, '0');
  const s = String(remaining % 60).padStart(2, '0');
  countdownEl.textContent = `${h}:${m}:${s}`;
}, 1000);

// Easter egg #1: clicking “Predictable Revenue” spins it.
const h1 = document.querySelector('h1');
if (h1) {
  h1.innerHTML = h1.innerHTML.replace('Predictable Revenue', '<span id="roll-word">Predictable Revenue</span>');
  const rollWord = document.getElementById('roll-word');
  rollWord.addEventListener('click', () => {
    rollWord.classList.remove('barrel-roll');
    void rollWord.offsetWidth;
    rollWord.classList.add('barrel-roll');
  });
}

// Easter egg #2: hover the final CTA for confetti burst.
function throwConfetti() {
  const layer = document.getElementById('confetti-layer');
  for (let i = 0; i < 60; i += 1) {
    const p = document.createElement('span');
    p.className = 'confetti';
    p.style.left = `${Math.random() * 100}%`;
    p.style.background = ['#67e8f9', '#a78bfa', '#f472b6', '#22d3ee'][Math.floor(Math.random() * 4)];
    p.style.animationDelay = `${Math.random() * 0.2}s`;
    layer.appendChild(p);
    setTimeout(() => p.remove(), 1300);
  }
}
document.getElementById('celebrate-btn').addEventListener('mouseenter', throwConfetti);

// Easter egg #3: secret keyword triggers VIP popup.
let typed = '';
const keyword = 'vipmode';
window.addEventListener('keydown', (e) => {
  typed = `${typed}${e.key.toLowerCase()}`.slice(-keyword.length);
  if (typed === keyword) {
    document.getElementById('vip-popup').classList.remove('hidden');
  }
});
document.getElementById('close-vip').addEventListener('click', () => {
  document.getElementById('vip-popup').classList.add('hidden');
});

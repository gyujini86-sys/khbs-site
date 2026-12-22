// KHBS 메인 히어로 3D 테스트: 기존 hero-table.svg 구성을 코드만으로 3D 씬으로 옮긴 것.
// 외부 모델·이미지 텍스처 없이 Three.js + 캔버스 프로시저럴 텍스처로 만든다(로고만 사이트의 /img/khbs-cream.png 사용).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const hero = document.querySelector('.hero');
const canvas = document.getElementById('hero3d');
const LITE = matchMedia('(pointer:coarse)').matches || innerWidth < 820;   // 휴대폰·태블릿: 가벼운 설정, 터치 스크롤 우선
const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GROUND = 0x0a0a0a, ACCENT = '#D9483B', CREAM = '#F4EEE2';
const FONT = '"Montserrat","Helvetica Neue",Arial,sans-serif';

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = mulberry32(20261222), rr = (a, b) => a + (b - a) * rnd();

const loadImage = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

async function main() {
  const logo = await loadImage('/img/khbs-cream.png');
  try { await document.fonts.load(`800 40px ${FONT}`); } catch (e) { /* 폰트가 없어도 진행 */ }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(GROUND, 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;            // r182+ 에서는 이 필터가 소프트 그림자다
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  const ANISO = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(GROUND);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 200);

  /* ───────── 캔버스 텍스처 도구 ───────── */
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
  const toTex = (c, o = {}) => {
    const t = new THREE.CanvasTexture(c);
    if (o.srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = ANISO;
    if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
    return t;
  };
  function grain(x, w, h, amp, chans = [0, 1, 2]) {
    const img = x.getImageData(0, 0, w, h), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const n = (rnd() - 0.5) * amp; for (let k = 0; k < chans.length; k++) d[i + chans[k]] += n; }
    x.putImageData(img, 0, 0);
  }
  function blobs(x, w, h, n, rmin, rmax, colorFn) {
    for (let i = 0; i < n; i++) {
      const px = rnd() * w, py = rnd() * h, r = rr(rmin, rmax), g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, colorFn(1)); g.addColorStop(1, colorFn(0)); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
    }
  }
  function scratches(x, w, h, n, style, lmin, lmax) {
    x.save(); x.strokeStyle = style; x.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const px = rnd() * w, py = rnd() * h, a = rnd() * 6.283, l = rr(lmin, lmax); x.lineWidth = rr(0.5, 1.4);
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
    }
    x.restore();
  }
  function roundRect(x, px, py, w, h, r) {
    x.beginPath(); x.moveTo(px + r, py);
    x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r);
    x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath();
  }
  function suit(x, type, px, py, s) {
    x.save(); x.translate(px, py); x.scale(s, s); x.beginPath();
    if (type === 'spade') {
      x.moveTo(0, -1); x.bezierCurveTo(0.25, -0.55, 0.95, -0.15, 0.95, 0.3); x.bezierCurveTo(0.95, 0.78, 0.35, 0.85, 0.08, 0.45);
      x.bezierCurveTo(0.1, 0.75, 0.2, 0.92, 0.4, 1); x.lineTo(-0.4, 1); x.bezierCurveTo(-0.2, 0.92, -0.1, 0.75, -0.08, 0.45);
      x.bezierCurveTo(-0.35, 0.85, -0.95, 0.78, -0.95, 0.3); x.bezierCurveTo(-0.95, -0.15, -0.25, -0.55, 0, -1);
    } else if (type === 'heart') {
      x.moveTo(0, 1); x.bezierCurveTo(-0.3, 0.6, -1, 0.15, -1, -0.42); x.bezierCurveTo(-1, -0.86, -0.68, -1, -0.47, -1);
      x.bezierCurveTo(-0.2, -1, 0, -0.8, 0, -0.55); x.bezierCurveTo(0, -0.8, 0.2, -1, 0.47, -1);
      x.bezierCurveTo(0.68, -1, 1, -0.86, 1, -0.42); x.bezierCurveTo(1, 0.15, 0.3, 0.6, 0, 1);
    } else if (type === 'diamond') {
      x.moveTo(0, -1); x.quadraticCurveTo(0.3, -0.38, 0.74, 0); x.quadraticCurveTo(0.3, 0.38, 0, 1);
      x.quadraticCurveTo(-0.3, 0.38, -0.74, 0); x.quadraticCurveTo(-0.3, -0.38, 0, -1);
    } else {
      x.arc(0, -0.5, 0.43, 0, 6.283); x.moveTo(-0.07, 0.2); x.arc(-0.5, 0.2, 0.43, 0, 6.283); x.moveTo(0.93, 0.2); x.arc(0.5, 0.2, 0.43, 0, 6.283);
      x.moveTo(0, 0.1); x.quadraticCurveTo(0.06, 0.8, 0.36, 1); x.lineTo(-0.36, 1); x.quadraticCurveTo(-0.06, 0.8, 0, 0.1);
    }
    x.closePath(); x.restore();
  }
  // 로고(크림색 PNG)를 원하는 색으로 물들인 캔버스
  function tintedLogo(color, w) {
    const h = Math.round(w * logo.height / logo.width), [c, x] = cv(w, h);
    x.drawImage(logo, 0, 0, w, h); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, w, h);
    return c;
  }

  /* ───────── 테이블 ───────── */
  const HW = 7.25, HL = 13, RAIL = 1.55;                 // 바깥 반폭·반길이, 레일 폭
  function stadium(hw, hl, Cls = THREE.Shape) {
    const s = new Cls(), d = hl - hw;
    s.moveTo(hw, -d); s.lineTo(hw, d); s.absarc(0, d, hw, 0, Math.PI, false);
    s.lineTo(-hw, -d); s.absarc(0, -d, hw, Math.PI, Math.PI * 2, false);
    return s;
  }
  const ring = (hw0, hl0, hw1, hl1) => { const s = stadium(hw0, hl0); s.holes.push(stadium(hw1, hl1, THREE.Path)); return s; };
  const flat = m => { m.rotation.x = -Math.PI / 2; return m; };      // XY 도형을 바닥에 눕힌다

  // 가죽 결(레일)
  const leatherBump = (() => {
    const [c, x] = cv(512, 512); x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4200; i++) {
      const px = rnd() * 512, py = rnd() * 512, r = rr(1.5, 5);
      x.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${rr(0.05, 0.16)})` : `rgba(0,0,0,${rr(0.06, 0.2)})`;
      for (const ox of [0, 512, -512]) for (const oy of [0, 512, -512]) {
        if (px + ox < -8 || px + ox > 520 || py + oy < -8 || py + oy > 520) continue;
        x.beginPath(); x.ellipse(px + ox, py + oy, r, r * rr(0.6, 1), rnd() * 3, 0, 6.283); x.fill();
      }
    }
    grain(x, 512, 512, 18); return c;
  })();
  const leatherRough = (() => {
    const [c, x] = cv(512, 512); x.fillStyle = 'rgb(150,150,150)'; x.fillRect(0, 0, 512, 512);
    blobs(x, 512, 512, 40, 20, 110, a => `rgba(90,90,90,${a * 0.3})`); blobs(x, 512, 512, 30, 20, 120, a => `rgba(220,220,220,${a * 0.25})`);
    grain(x, 512, 512, 22); return c;
  })();

  // 펠트: 스피드클로스 직조 + 베팅 라인 + 가장자리로 갈수록 어두워지는 색
  const FHW = HW - RAIL, FHL = HL - RAIL;
  const feltGeo = new THREE.ShapeGeometry(stadium(FHW + 0.2, FHL + 0.2), 48);
  { const p = feltGeo.attributes.position, u = feltGeo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / (2 * HW) + 0.5, p.getY(i) / (2 * HL) + 0.5); u.needsUpdate = true; }
  const feltMap = (() => {
    const W = 1024, H = Math.round(W * HL / HW), [c, x] = cv(W, H), sx = W / (2 * HW);
    const g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H * 0.52);
    g.addColorStop(0, '#225444'); g.addColorStop(0.6, '#1b4538'); g.addColorStop(1, '#12302a');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    blobs(x, W, H, 60, 40, 220, a => `rgba(0,0,0,${a * 0.07})`);
    blobs(x, W, H, 30, 40, 200, a => `rgba(255,255,255,${a * 0.025})`);
    // 베팅 라인
    const lw = (FHW - 1.25) * sx, lh = (FHL - 1.25) * sx;
    x.strokeStyle = 'rgba(214,214,196,.5)'; x.lineWidth = 2.6;
    roundRect(x, W / 2 - lw, H / 2 - lh, lw * 2, lh * 2, lw); x.stroke();
    grain(x, W, H, 7); return c;
  })();
  const weave = (() => {                                   // 다이아몬드 직조 타일
    const [c, x] = cv(64, 64); x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, 64, 64);
    x.lineWidth = 1.6;
    for (let i = -64; i < 128; i += 8) {
      x.strokeStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke();
      x.strokeStyle = 'rgba(0,0,0,.34)'; x.beginPath(); x.moveTo(i + 64, 0); x.lineTo(i, 64); x.stroke();
    }
    grain(x, 64, 64, 26); return c;
  })();
  const felt = flat(new THREE.Mesh(feltGeo, new THREE.MeshPhysicalMaterial({
    map: toTex(feltMap, { srgb: true }), roughness: 0.92, metalness: 0,
    bumpMap: toTex(weave, { repeat: [46, 82] }), bumpScale: 0.5,
    sheen: 0.55, sheenRoughness: 0.55, sheenColor: new THREE.Color(0x4f8f79), envMapIntensity: 0.5,
  })));
  felt.receiveShadow = true; scene.add(felt);

  // 펠트 위에 인쇄된 KHBS 워드마크
  const LOGO_W = 5.0, LOGO_H = LOGO_W * logo.height / logo.width, LOGO_Z = -1.75;
  const logoMesh = flat(new THREE.Mesh(new THREE.PlaneGeometry(LOGO_W, LOGO_H), new THREE.MeshStandardMaterial({
    map: toTex(tintedLogo('#c9cdbf', 900), { srgb: true }), transparent: true, opacity: 0.62, roughness: 0.9,
    depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  })));
  logoMesh.position.set(0, 0.004, LOGO_Z); logoMesh.receiveShadow = true; scene.add(logoMesh);

  // 패딩 레일(둥글게 부푼 가죽)
  const railGeo = new THREE.ExtrudeGeometry(ring(HW, HL, FHW, FHL), { depth: 0.2, bevelEnabled: true, bevelThickness: 0.42, bevelSize: 0.42, bevelOffset: -0.42, bevelSegments: 8, curveSegments: 40 });
  const rail = flat(new THREE.Mesh(railGeo, new THREE.MeshStandardMaterial({
    color: 0x111112, roughness: 1, roughnessMap: toTex(leatherRough, { repeat: [0.35, 0.35] }),
    bumpMap: toTex(leatherBump, { repeat: [0.9, 0.9] }), bumpScale: 1.2, envMapIntensity: 1.1,
  })));
  rail.position.y = 0.3; rail.castShadow = rail.receiveShadow = true; scene.add(rail);

  // 레일 바깥을 두르는 붉은 LED
  const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(ACCENT).multiplyScalar(2.3) });
  const led = flat(new THREE.Mesh(new THREE.ExtrudeGeometry(ring(HW + 0.16, HL + 0.16, HW - 0.05, HL - 0.05), { depth: 0.2, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 40 }), ledMat));
  led.position.y = 0.02; scene.add(led);
  // 펠트 안쪽 가장자리의 가는 LED 라인
  const ledIn = flat(new THREE.Mesh(new THREE.ShapeGeometry(ring(FHW + 0.02, FHL + 0.02, FHW - 0.05, FHL - 0.05), 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(ACCENT).multiplyScalar(1.5) })));
  ledIn.position.y = 0.012; scene.add(ledIn);

  // 테이블 몸통과 바닥에 번지는 붉은 빛
  const body = flat(new THREE.Mesh(new THREE.ExtrudeGeometry(stadium(HW - 0.1, HL - 0.1), { depth: 2.2, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3, curveSegments: 40 }),
    new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.55, roughnessMap: toTex(leatherRough, { repeat: [0.2, 0.2] }) })));
  body.position.y = -2.3; scene.add(body);
  const glowTex = (() => {
    const [c, x] = cv(512, 512), g = x.createRadialGradient(256, 256, 60, 256, 256, 256);
    g.addColorStop(0, 'rgba(217,72,59,.85)'); g.addColorStop(0.45, 'rgba(180,50,40,.32)'); g.addColorStop(1, 'rgba(120,30,25,0)');
    x.fillStyle = g; x.fillRect(0, 0, 512, 512); return toTex(c, { srgb: true });
  })();
  const glow = flat(new THREE.Mesh(new THREE.PlaneGeometry(64, 84), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false })));
  glow.position.y = -2.4; scene.add(glow);

  /* ───────── 칩 ───────── */
  const CHIP_R = 0.5, CHIP_HH = 0.0425, CHIP_H = CHIP_HH * 2, SPOTS = 6, SPOT_HALF = 0.2;
  const chipGeo = (() => {
    const R = CHIP_R, H = CHIP_HH, B = 0.012, RI = 0.3, D = 0.0035, ARC = 5, SEG = LITE ? 56 : 88;
    const pts = [], band = [], kind = [];
    const push = (px, py, b, k) => { pts.push(new THREE.Vector2(px, py)); band.push(b); kind.push(k); };
    push(0, -H + D, 'f', 'f'); push(RI, -H + D, 'f', 'f'); push(RI + 0.008, -H, 'f', 'f'); push(R - B, -H, 'x', 'f');
    for (let k = 0; k <= ARC; k++) { const a = -Math.PI / 2 + (k / ARC) * Math.PI / 2; push(R - B + Math.cos(a) * B, -H + B + Math.sin(a) * B, 'e', 'e'); }
    for (let k = 0; k <= ARC; k++) { const a = (k / ARC) * Math.PI / 2; push(R - B + Math.cos(a) * B, H - B + Math.sin(a) * B, k === ARC ? 'x' : 'e', 'e'); }
    push(R - B, H, 'f', 'f'); push(RI + 0.008, H, 'f', 'f'); push(RI, H - D, 'f', 'f'); push(0, H - D, 'f', 'f');
    const geo = new THREE.LatheGeometry(pts, SEG), n = pts.length, pos = geo.attributes.position, uv = geo.attributes.uv;
    const e0 = kind.indexOf('e'), e1 = kind.lastIndexOf('e'), len = [0];
    for (let j = e0 + 1; j <= e1; j++) len.push(len[len.length - 1] + pts[j].distanceTo(pts[j - 1]));
    for (let i = 0; i <= SEG; i++) for (let j = 0; j < n; j++) {
      const idx = i * n + j;
      if (kind[j] === 'e') uv.setXY(idx, i / SEG, len[j - e0] / len[len.length - 1]);
      else uv.setXY(idx, 0.5 + pos.getX(idx) / (2 * R), 0.5 - pos.getZ(idx) / (2 * R));
    }
    uv.needsUpdate = true;
    const fi = [], ei = [];
    for (let i = 0; i < SEG; i++) for (let j = 0; j < n - 1; j++) {
      if (band[j] === 'x') continue;
      const a = j + i * n, b = a + n, c = b + 1, d = a + 1; (band[j] === 'f' ? fi : ei).push(a, b, d, c, d, b);
    }
    geo.setIndex(fi.concat(ei)); geo.clearGroups(); geo.addGroup(0, fi.length, 0); geo.addGroup(fi.length, ei.length, 1);
    return geo;
  })();
  const spotAngle = k => Math.PI / 2 - (k / SPOTS) * Math.PI * 2;
  const spotPath = (x, C, R, k) => { const a = spotAngle(k); x.beginPath(); x.arc(C, C, R, a - SPOT_HALF, a + SPOT_HALF); x.arc(C, C, R * 0.745, a + SPOT_HALF, a - SPOT_HALF, true); x.closePath(); };

  // 라벨: 어두운 원 안에 KHBS 워드마크와 금속 링
  function inlayArt(x, C, R, ringStyle, logoCanvas) {
    x.save(); x.strokeStyle = ringStyle;
    x.lineWidth = R * 0.014; x.beginPath(); x.arc(C, C, R * 0.56, 0, 6.283); x.stroke();
    x.lineWidth = R * 0.005; x.beginPath(); x.arc(C, C, R * 0.525, 0, 6.283); x.stroke();
    const w = R * 0.84, h = w * logo.height / logo.width; x.drawImage(logoCanvas, C - w / 2, C - h / 2, w, h);
    x.restore();
  }
  const S = 512;
  function chipFaceMap(p) {
    const [c, x] = cv(S, S), C = S / 2, R = S / 2;
    x.fillStyle = p.base; x.fillRect(0, 0, S, S);
    blobs(x, S, S, 50, 16, 80, a => `rgba(${p.mottle},${a * 0.07})`);
    for (let k = 0; k < SPOTS; k++) { spotPath(x, C, R, k); x.fillStyle = p.spot; x.fill(); }
    x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = R * 0.006; x.beginPath(); x.arc(C, C, R * 0.745, 0, 6.283); x.stroke();
    x.beginPath(); x.arc(C, C, R * 0.6, 0, 6.283); x.fillStyle = '#0e0e0f'; x.fill();
    inlayArt(x, C, R, p.ring, tintedLogo(CREAM, 480));
    grain(x, S, S, 9); return c;
  }
  const chipORM = (() => {
    const [c, x] = cv(S, S), C = S / 2, R = S / 2;
    x.fillStyle = 'rgb(0,205,0)'; x.fillRect(0, 0, S, S);
    x.beginPath(); x.arc(C, C, R * 0.6, 0, 6.283); x.fillStyle = 'rgb(0,96,0)'; x.fill();
    inlayArt(x, C, R, 'rgb(0,58,255)', tintedLogo('rgb(0,70,0)', 480));
    x.globalCompositeOperation = 'lighter'; x.save(); x.beginPath(); x.arc(C, C, R * 0.6, 0, 6.283); x.clip();
    blobs(x, S, S, 20, 16, 60, a => `rgba(0,255,0,${a * 0.16})`); scratches(x, S, S, 50, 'rgba(0,255,0,.22)', 10, 70);
    x.restore(); x.globalCompositeOperation = 'source-over'; grain(x, S, S, 22, [1]); return c;
  })();
  const chipFaceBump = (() => {
    const [c, x] = cv(S, S), C = S / 2, R = S / 2;
    x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, S, S);
    for (let k = 0; k < SPOTS; k++) { spotPath(x, C, R, k); x.fillStyle = 'rgb(136,136,136)'; x.fill(); x.strokeStyle = 'rgb(84,84,84)'; x.lineWidth = 1.6; x.stroke(); }
    x.strokeStyle = 'rgb(88,88,88)'; x.lineWidth = R * 0.012;
    for (const r of [0.745, 0.615]) { x.beginPath(); x.arc(C, C, R * r, 0, 6.283); x.stroke(); }
    const types = ['spade', 'heart', 'club', 'diamond'];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.283; x.save(); x.translate(C + Math.cos(a) * R * 0.68, C + Math.sin(a) * R * 0.68); x.rotate(a + Math.PI / 2);
      suit(x, types[i % 4], 0, 0, R * 0.036); x.fillStyle = 'rgb(196,196,196)'; x.fill(); x.restore();
    }
    grain(x, S, S, 16);
    x.beginPath(); x.arc(C, C, R * 0.6, 0, 6.283); x.fillStyle = 'rgb(122,122,122)'; x.fill(); return c;
  })();
  const EW = 1024, EH = 64;
  function chipEdgeMap(p) {
    const [c, x] = cv(EW, EH); x.fillStyle = p.base; x.fillRect(0, 0, EW, EH);
    const hw = SPOT_HALF / 6.283 * EW; x.fillStyle = p.spot;
    for (let k = 0; k <= SPOTS; k++) x.fillRect(k / SPOTS * EW - hw, 0, hw * 2, EH);
    grain(x, EW, EH, 9); return c;
  }
  const chipEdgeBump = (() => {
    const [c, x] = cv(EW, EH); x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, EW, EH);
    const hw = SPOT_HALF / 6.283 * EW;
    for (let k = 0; k <= SPOTS; k++) { const cx = k / SPOTS * EW; x.fillStyle = 'rgb(82,82,82)'; x.fillRect(cx - hw - 1, 0, 2, EH); x.fillRect(cx + hw - 1, 0, 2, EH); }
    for (let px = 0; px < EW; px += 13) {
      const u = (px / EW * SPOTS) % 1; if (u < 0.2 || u > 0.8) continue;
      x.beginPath(); x.moveTo(px, 20); x.lineTo(px + 4.5, 32); x.lineTo(px, 44); x.lineTo(px - 4.5, 32); x.closePath(); x.fillStyle = 'rgb(182,182,182)'; x.fill();
    }
    grain(x, EW, EH, 18); return c;
  })();
  const chipEdgeRough = (() => { const [c, x] = cv(EW, EH); x.fillStyle = 'rgb(202,202,202)'; x.fillRect(0, 0, EW, EH); blobs(x, EW, EH, 40, 10, 40, a => `rgba(120,120,120,${a * 0.35})`); grain(x, EW, EH, 20); return c; })();
  const tFaceBump = toTex(chipFaceBump), tORM = toTex(chipORM), tEdgeBump = toTex(chipEdgeBump), tEdgeRough = toTex(chipEdgeRough);
  function chipMats(p) {
    return [
      new THREE.MeshStandardMaterial({ map: toTex(chipFaceMap(p), { srgb: true }), roughnessMap: tORM, metalnessMap: tORM, roughness: 1, metalness: 1, bumpMap: tFaceBump, bumpScale: 1.4 }),
      new THREE.MeshStandardMaterial({ map: toTex(chipEdgeMap(p), { srgb: true }), roughnessMap: tEdgeRough, roughness: 1, metalness: 0, bumpMap: tEdgeBump, bumpScale: 1.2 }),
    ];
  }
  // 기존 그림의 세 무리: 레드 · 크림 · 골드 (색뿐 아니라 밝기와 스팟 색도 서로 다르게)
  const MATS = {
    red:   chipMats({ base: '#b3352b', spot: '#efe6d2', ring: '#d6b46e', mottle: '0,0,0' }),
    cream: chipMats({ base: '#ddd3bb', spot: '#1a1a1b', ring: '#d6b46e', mottle: '90,70,40' }),
    gold:  chipMats({ base: '#c29a4a', spot: '#f2ead8', ring: '#e9d3a0', mottle: '60,40,0' }),
  };
  const contactTex = (() => { const [c, x] = cv(128, 128), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(0.56, 'rgba(0,0,0,.65)'); g.addColorStop(0.78, 'rgba(0,0,0,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return toTex(c, { srgb: true }); })();
  function stack(mats, px, pz, count) {
    let ox = 0, oz = 0;
    for (let i = 0; i < count; i++) {
      if (i > 0) { const big = rnd() < 0.22; ox += rr(-1, 1) * (big ? 0.045 : 0.007); oz += rr(-1, 1) * (big ? 0.045 : 0.007); }
      const m = new THREE.Mesh(chipGeo, mats); m.position.set(px + ox, CHIP_HH + i * (CHIP_H + 0.0007), pz + oz); m.rotation.y = rnd() * 6.283;
      m.castShadow = m.receiveShadow = true; scene.add(m);
    }
    const s = flat(new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false })));
    s.position.set(px, 0.006, pz); s.renderOrder = 1; scene.add(s);
  }
  stack(MATS.red, -3.55, -3.1, 7); stack(MATS.red, -2.45, -3.75, 4); stack(MATS.red, -2.95, -2.3, 1);
  stack(MATS.cream, -0.55, -7.2, 5); stack(MATS.cream, 0.5, -6.7, 2);
  stack(MATS.gold, 3.9, 4.6, 8); stack(MATS.gold, 2.9, 5.35, 5); stack(MATS.gold, 3.55, 5.75, 2);

  /* ───────── 보드 카드 5장 ───────── */
  const CW = 1.628, CH = 2.28, CT = 0.011, CB = 0.0016;
  function cardShape(w, h, r) {
    const s = new THREE.Shape(), x0 = -w / 2, y0 = -h / 2;
    s.moveTo(x0 + r, y0); s.lineTo(x0 + w - r, y0); s.absarc(x0 + w - r, y0 + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x0 + w, y0 + h - r); s.absarc(x0 + w - r, y0 + h - r, r, 0, Math.PI / 2, false);
    s.lineTo(x0 + r, y0 + h); s.absarc(x0 + r, y0 + h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x0, y0 + r); s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false); return s;
  }
  const cardBodyGeo = new THREE.ExtrudeGeometry(cardShape(CW - CB * 2, CH - CB * 2, 0.1), { depth: CT - CB * 2, bevelEnabled: true, bevelThickness: CB, bevelSize: CB, bevelSegments: 2, curveSegments: 8 });
  const cardFaceGeo = new THREE.ShapeGeometry(cardShape(CW - 0.006, CH - 0.006, 0.098), 8);
  { const p = cardFaceGeo.attributes.position, u = cardFaceGeo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / CW + 0.5, p.getY(i) / CH + 0.5); u.needsUpdate = true; }
  const cardCore = new THREE.MeshStandardMaterial({ color: 0xe9e1cd, roughness: 0.6 });
  const linen = (() => {
    const [c, x] = cv(256, 256); x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) { x.fillStyle = `rgba(255,255,255,${rr(0.08, 0.2)})`; x.fillRect(0, y, 256, 2); }
    for (let px = 0; px < 256; px += 4) { x.fillStyle = `rgba(0,0,0,${rr(0.08, 0.2)})`; x.fillRect(px, 0, 2, 256); }
    return toTex(c, { repeat: [3, 4.2] });
  })();
  function cardFace(rank, type) {
    const W = 512, H = 717, red = type === 'heart' || type === 'diamond', ink = red ? '#b3261e' : '#161616';
    const [c, x] = cv(W, H); x.fillStyle = '#efe6d0'; x.fillRect(0, 0, W, H);
    blobs(x, W, H, 14, 60, 200, a => `rgba(120,90,40,${a * 0.05})`);
    x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    for (let k = 0; k < 2; k++) {
      x.save(); if (k) { x.translate(W, H); x.rotate(Math.PI); }
      x.font = `800 128px ${FONT}`; x.fillText(rank, 92, 150); suit(x, type, 92, 208, 36); x.fill(); x.restore();
    }
    suit(x, type, W / 2, H / 2 + 6, 118); x.fill();
    grain(x, W, H, 7);
    const [co, xo] = cv(W, H); xo.fillStyle = 'rgb(118,118,118)'; xo.fillRect(0, 0, W, H);      // 코팅된 카드: 반광
    blobs(xo, W, H, 26, 30, 130, a => `rgba(210,210,210,${a * 0.3})`); scratches(xo, W, H, 60, 'rgba(220,220,220,.3)', 14, 120); grain(xo, W, H, 16);
    return new THREE.MeshStandardMaterial({ map: toTex(c, { srgb: true }), roughnessMap: toTex(co), roughness: 1, metalness: 0, bumpMap: linen, bumpScale: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  }
  const BOARD = [['A', 'spade'], ['K', 'heart'], ['8', 'club'], ['4', 'diamond'], ['2', 'spade']], BOARD_Z = 1.35, GAP = 1.86;
  BOARD.forEach(([rank, type], i) => {
    const g = new THREE.Group(), f = new THREE.Group(); f.rotation.x = -Math.PI / 2;
    const b = new THREE.Mesh(cardBodyGeo, cardCore); b.position.z = CB; b.castShadow = b.receiveShadow = true;
    const face = new THREE.Mesh(cardFaceGeo, cardFace(rank, type)); face.position.z = CT + 0.0003; face.receiveShadow = true;
    f.add(b, face); g.add(f);
    g.position.set((i - 2) * GAP + rr(-0.03, 0.03), 0.002, BOARD_Z + rr(-0.04, 0.04)); g.rotation.y = rr(-0.035, 0.035); scene.add(g);
  });

  /* ───────── 환경맵 · 조명 ───────── */
  {
    const env = new THREE.Scene(); env.background = new THREE.Color(0x010101);
    const box = (w, h, color, k, pos) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide, toneMapped: false })); m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m); };
    box(8, 8, 0xfff1dc, 5, [-2, 9, 2]); box(2.2, 8, 0xffe9cc, 7, [-9, 3.5, 4]);
    box(8, 1.6, 0xff4a38, 6, [0, 1.4, -10]); box(1.6, 6, 0xff5a44, 4, [9, 2, -3]); box(3, 3, 0xffffff, 0.8, [6, 3, 8]);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, 0.035).texture; pm.dispose();
    scene.environmentIntensity = 0.42;
  }
  const aim = new THREE.Object3D(); aim.position.set(0, 0, 0.5); scene.add(aim);
  const key = new THREE.SpotLight(0xffe9cf, 4600, 90, 0.5, 0.85, 2);
  key.position.set(-11, 27, 13); key.target = aim; key.castShadow = true;
  key.shadow.mapSize.set(LITE ? 1024 : 4096, LITE ? 1024 : 4096); key.shadow.camera.near = 12; key.shadow.camera.far = 50;
  key.shadow.bias = -0.0002; key.shadow.normalBias = 0.02; key.shadow.radius = 3; scene.add(key);
  const rimL = new THREE.SpotLight(0xff4a3a, 3200, 80, 0.6, 0.9, 2); rimL.position.set(13, 9, -20); rimL.target = aim; scene.add(rimL);   // 뒤쪽에서 넘어오는 붉은 조명
  const fill = new THREE.DirectionalLight(0xdfe6ff, 0.16); fill.position.set(12, 8, 14); fill.target = aim; scene.add(fill);

  /* ───────── 먼지 ───────── */
  const DUST_N = LITE ? 140 : 320, dustGeo = new THREE.BufferGeometry();
  { const p = new Float32Array(DUST_N * 3), s = new Float32Array(DUST_N * 4);
    for (let i = 0; i < DUST_N; i++) { p[i * 3] = rr(-11, 11); p[i * 3 + 1] = rr(0, 12); p[i * 3 + 2] = rr(-15, 15); for (let k = 0; k < 4; k++) s[i * 4 + k] = rnd(); }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(p, 3)); dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(s, 4)); }
  const dustMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uScale: { value: 1000 }, uLightPos: { value: key.position.clone() }, uLightDir: { value: aim.position.clone().sub(key.position).normalize() }, uCos: { value: Math.cos(key.angle) } },
    vertexShader: `
      attribute vec4 aSeed; uniform float uTime, uScale, uCos; uniform vec3 uLightPos, uLightDir; varying float vA;
      void main() {
        vec3 p = position; float t = uTime;
        p.y = mod(position.y + t * 0.05 * (0.4 + aSeed.y), 12.0);
        p.x += 0.9 * sin(t * 0.09 + aSeed.x * 6.2831) + 0.3 * sin(t * 0.31 + aSeed.z * 6.2831);
        p.z += 0.9 * cos(t * 0.07 + aSeed.y * 6.2831) + 0.3 * cos(t * 0.27 + aSeed.w * 6.2831);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = max(1.0, uScale * (0.018 + 0.04 * aSeed.w) / -mv.z);
        float cone = smoothstep(uCos - 0.01, uCos + 0.05, dot(normalize(p - uLightPos), uLightDir));
        float fadeY = smoothstep(0.0, 1.0, p.y) * (1.0 - smoothstep(10.0, 12.0, p.y));
        vA = (0.05 + 0.95 * cone) * fadeY * (0.65 + 0.35 * sin(t * (0.5 + aSeed.z) + aSeed.x * 40.0)) * (0.35 + 0.65 * aSeed.x);
      }`,
    fragmentShader: `varying float vA; void main() { float a = smoothstep(0.5, 0.05, length(gl_PointCoord - 0.5)); gl_FragColor = vec4(vec3(1.0, 0.92, 0.82) * a * vA * 0.42, 1.0); }`,
  });
  const dust = new THREE.Points(dustGeo, dustMat); dust.frustumCulled = false; scene.add(dust);

  /* ───────── 카메라 · 컨트롤 ───────── */
  const TARGET = new THREE.Vector3(0, 0, 0.4), HOME = new THREE.Spherical(47, 0.7, 0.3);
  camera.position.setFromSpherical(HOME).add(TARGET);
  let controls = null, interacting = false, idle = 99, drifting = false, driftT = 0;
  const sph = new THREE.Spherical(), tmp = new THREE.Vector3(), base = { theta: HOME.theta, phi: HOME.phi, r: HOME.radius };
  if (!LITE) {
    controls = new OrbitControls(camera, canvas);
    controls.target.copy(TARGET); controls.enableDamping = true; controls.dampingFactor = 0.06;
    controls.enablePan = false; controls.enableZoom = false;            // 휠은 페이지 스크롤에 양보한다
    controls.rotateSpeed = 0.5; controls.minPolarAngle = 0.12; controls.maxPolarAngle = 1.36;
    controls.addEventListener('start', () => { interacting = true; drifting = false; idle = 0; hero.classList.add('touched'); });
    controls.addEventListener('end', () => { interacting = false; idle = 0; });
    controls.update();
  } else { camera.lookAt(TARGET); canvas.style.touchAction = 'auto'; canvas.style.pointerEvents = 'none'; }

  /* ───────── 후처리 ───────── */
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: LITE ? 2 : 4 }));
  composer.addPass(new RenderPass(scene, camera));
  let bokeh = null;
  if (!LITE) {
    bokeh = new BokehPass(scene, camera, { focus: 40, aperture: 0.00005, maxblur: 0.0028 });
    const r0 = bokeh.render.bind(bokeh); bokeh.render = (...a) => { dust.visible = false; try { r0(...a); } finally { dust.visible = true; } };
    composer.addPass(bokeh);
  }
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.26, 0.6, 1.25));   // LED 띠만 은은하게 번진다
  composer.addPass(new OutputPass());
  const finish = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){
        vec2 d = vUv - 0.5; vec3 c = texture2D(tDiffuse, vUv).rgb;
        c *= mix(0.62, 1.0, smoothstep(0.95, 0.25, length(d * vec2(1.0, 1.1))));
        c += (hash(vUv * uRes + fract(uTime) * 91.7) - 0.5) * 0.018;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  composer.addPass(finish);

  function resize() {
    const w = Math.max(1, hero.clientWidth), h = Math.max(1, hero.clientHeight), pr = Math.min(devicePixelRatio || 1, LITE ? 1.5 : 2);
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false); composer.setPixelRatio(pr); composer.setSize(w, h);
    camera.aspect = w / h;
    const narrow = w < 820;
    camera.fov = narrow ? 44 : (camera.aspect < 1.5 ? 36 : 30);
    // 넓은 화면: 문구가 왼쪽에 있으니 테이블을 오른쪽으로 민다. 좁은 화면: 위쪽으로 올린다.
    if (narrow) camera.setViewOffset(w, h, 0, h * 0.2, w, h); else camera.setViewOffset(w, h, -w * 0.2, h * 0.03, w, h);
    camera.updateProjectionMatrix();
    if (bokeh) bokeh.uniforms.aspect.value = camera.aspect;
    dustMat.uniforms.uScale.value = h * pr / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    finish.uniforms.uRes.value.set(w * pr, h * pr);
    dirty = true;
  }
  let dirty = true, visible = true, last = performance.now(), time = 0, shown = false;
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { threshold: 0 }).observe(hero);   // 화면 밖이면 그리지 않는다
  resize();

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    if (!visible || document.hidden) return;
    if (STILL && !dirty && !interacting && idle > 1) return;          // 움직임 줄이기 설정: 드래그할 때만 다시 그린다
    dirty = false; time += dt;
    if (!interacting) idle += dt;
    if (!STILL && !interacting && idle > 2.5) {
      if (!drifting) { if (controls) { tmp.copy(camera.position).sub(TARGET); sph.setFromVector3(tmp); base.theta = sph.theta; base.phi = sph.phi; base.r = sph.radius; } driftT = 0; drifting = true; }
      driftT += dt;
      sph.set(base.r * (1 + 0.035 * Math.sin(driftT * 0.085)), THREE.MathUtils.clamp(base.phi + 0.045 * Math.sin(driftT * 0.13), 0.12, 1.36), base.theta + 0.3 * Math.sin(driftT * 0.09));
      camera.position.setFromSpherical(sph).add(TARGET);
    }
    if (controls) controls.update(); else camera.lookAt(TARGET);
    if (bokeh) bokeh.uniforms.focus.value = camera.position.distanceTo(TARGET);
    dustMat.uniforms.uTime.value = time; finish.uniforms.uTime.value = time;
    composer.render(dt);
    if (!shown) { shown = true; hero.classList.add('ready'); }       // 첫 프레임이 그려진 뒤에 기존 그림과 교체
  }
  requestAnimationFrame(frame);
}

main().catch(err => { hero.classList.add('no3d'); console.warn('hero3d: 3D를 띄우지 못해 기존 그림을 보여 줍니다.', err); });

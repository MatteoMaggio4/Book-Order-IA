import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function ThreeBurgerScene({ className = '', intensity = 1, scrollProgress = 0 }) {
  const mountRef = useRef(null);
  const scrollRef = useRef(scrollProgress);

  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    /* ── RENDERER ── */
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    mount.appendChild(renderer.domElement);

    /* ── SCENE / CAMERA ── */
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0.8, 11.5);

    /* ── LIGHTS ── */
    const keyLight = new THREE.SpotLight(0xff6820, 55 * intensity, 35, Math.PI / 4.5, 0.28, 1);
    keyLight.position.set(-4, 9, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight, keyLight.target);

    const rimLight = new THREE.PointLight(0xd7ff37, 14 * intensity, 22);
    rimLight.position.set(5, 2, -5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xff3500, 8 * intensity, 18);
    fillLight.position.set(0, -4, 7);
    scene.add(fillLight);

    const underGlow = new THREE.PointLight(0xff7a00, 12 * intensity, 12);
    underGlow.position.set(0, -2.2, 2);
    scene.add(underGlow);

    scene.add(new THREE.AmbientLight(0xffe5cc, 1.2));

    /* ── HELPERS ── */
    const mat = (color, roughness = 0.45, metalness = 0.04, emissive = 0x000000, eI = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity: eI });

    /* ── GROUP ── */
    const group = new THREE.Group();
    group.rotation.set(-0.06, 0.25, 0);
    scene.add(group);

    /* ═══════════════════ TOP BUN ═══════════════════ */
    const bunRadius = 2.48;
    const bunScale = { x: 1.04, y: 0.86, z: 0.68 };
    const bunTopGeo = new THREE.SphereGeometry(bunRadius, 96, 48, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const tPos = bunTopGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      const x = tPos.getX(i); const y = tPos.getY(i); const z = tPos.getZ(i);
      const bump = (Math.sin(x * 3.2 + 0.5) * Math.sin(z * 3.6 + 0.3)) * 0.045;
      const edge = Math.sqrt(x * x + z * z) > 1.92 ? (Math.sqrt(x * x + z * z) - 1.92) * 0.05 : 0;
      tPos.setY(i, y + bump - edge);
    }
    bunTopGeo.computeVertexNormals();

    const bunTopMat = new THREE.MeshStandardMaterial({
      color: 0x9e4008, roughness: 0.45, metalness: 0.01,
      emissive: 0x1a0800, emissiveIntensity: 0.12,
    });
    const bunTop = new THREE.Mesh(bunTopGeo, bunTopMat);
    bunTop.scale.set(bunScale.x, bunScale.y, bunScale.z);
    bunTop.position.y = 1.22;
    bunTop.castShadow = true;
    group.add(bunTop);

    /* Gloss streak on top bun */
    const glossGeo = new THREE.SphereGeometry(bunRadius, 24, 12, Math.PI * 0.18, Math.PI * 0.5, 0.06, Math.PI * 0.18);
    const glossMat = new THREE.MeshStandardMaterial({ color: 0xffd080, roughness: 0.06, transparent: true, opacity: 0.28 });
    const gloss = new THREE.Mesh(glossGeo, glossMat);
    gloss.scale.set(bunScale.x, bunScale.y, bunScale.z);
    gloss.position.y = 1.23;
    group.add(gloss);

    /* ─ Sesame seeds ─ */
    const sesameMat = mat(0xffe2a8, 0.28, 0.02);
    [
      [-1.1, 0.28], [-0.3, -0.18], [0.55, 0.32], [1.15, -0.08],
      [0.06, 0.48], [-0.75, -0.32], [0.82, 0.12], [-0.5, 0.5],
    ].forEach(([sx, sz], idx) => {
      const geo = new THREE.SphereGeometry(0.145, 10, 5);
      const s = new THREE.Mesh(geo, sesameMat);
      const bx = sx * bunScale.x; const bz = sz * bunScale.z;
      const r = Math.sqrt((bx / bunScale.x) ** 2 + (bz / bunScale.z) ** 2) / bunRadius;
      const by = Math.sqrt(Math.max(0, 1 - r * r)) * bunRadius * bunScale.y + 1.25;
      s.position.set(bx, by + 0.09, bz);
      s.scale.set(1.95, 0.44, 0.88);
      s.rotation.z = idx * 0.44 + 0.2;
      group.add(s);
    });

    /* ═══════════════════ SAUCE ═══════════════════ */
    const sauceMat = new THREE.MeshStandardMaterial({
      color: 0xe31212, roughness: 0.22, metalness: 0.06,
      emissive: 0x5a0000, emissiveIntensity: 0.3,
    });
    const sauceDisk = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.4, 0.22, 56), sauceMat);
    sauceDisk.position.y = 0.9;
    sauceDisk.scale.z = 0.68;
    group.add(sauceDisk);
    /* Sauce drips */
    [[-1.8, 0.5], [1.6, -0.4], [0.2, 1.4], [-0.8, -1.1]].forEach(([dx, dz]) => {
      const dGeo = new THREE.CylinderGeometry(0.15, 0.06, 0.7, 8);
      const d = new THREE.Mesh(dGeo, sauceMat);
      d.position.set(dx, 0.56, dz);
      group.add(d);
    });

    /* ═══════════════════ BACON ═══════════════════ */
    const baconRedMat = mat(0x8b1010, 0.55, 0.04);
    const baconFatMat = mat(0xd8937e, 0.42, 0.04);
    for (let b = 0; b < 2; b++) {
      const bg = new THREE.Group();
      const meatGeo = new THREE.BoxGeometry(4.8, 0.15, 0.52);
      bg.add(new THREE.Mesh(meatGeo, baconRedMat));
      for (let f = 0; f < 4; f++) {
        const fg = new THREE.BoxGeometry(4.8, 0.16, 0.09);
        const fat = new THREE.Mesh(fg, baconFatMat);
        fat.position.set(0, 0.01, -0.22 + f * 0.15);
        bg.add(fat);
      }
      bg.position.set(b * 0.5 - 0.25, 0.7 + b * 0.19, b * 0.28 - 0.14);
      bg.rotation.z = b ? -0.14 : 0.14;
      bg.rotation.y = b ? 0.1 : -0.1;
      bg.castShadow = true;
      group.add(bg);
    }

    /* ═══════════════════ CHEESE ═══════════════════ */
    const cheeseMat = new THREE.MeshStandardMaterial({
      color: 0xffb820, roughness: 0.22, metalness: 0.1,
      emissive: 0x7a4200, emissiveIntensity: 0.25,
    });
    const cheeseSlab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.2, 3.4), cheeseMat);
    cheeseSlab.position.y = 0.3;
    cheeseSlab.rotation.y = 0.15;
    cheeseSlab.castShadow = true;
    group.add(cheeseSlab);
    /* Cheese drips */
    [[-2.5, 0.9, 0.7], [2.3, 0.9, -0.4], [0.4, 0.9, 1.6], [-1.0, 0.9, -1.4]].forEach(([dx, dy, dz]) => {
      const dripGeo = new THREE.CylinderGeometry(0.16, 0.06, 0.85, 8);
      const drip = new THREE.Mesh(dripGeo, cheeseMat);
      drip.position.set(dx, dy - 0.6, dz);
      group.add(drip);
    });

    /* ═══════════════════ LETTUCE ═══════════════════ */
    const lettuceMat = new THREE.MeshStandardMaterial({
      color: 0x2a7818, roughness: 0.85, metalness: 0,
      emissive: 0x081a04, emissiveIntensity: 0.25,
      side: THREE.DoubleSide,
    });
    for (let l = 0; l < 4; l++) {
      const lGeo = new THREE.TorusGeometry(2.4 + l * 0.18, 0.24, 6, 32, Math.PI * 1.35);
      const leaf = new THREE.Mesh(lGeo, lettuceMat);
      leaf.rotation.x = Math.PI / 2;
      leaf.rotation.z = (l * Math.PI * 2) / 4 + 0.4;
      leaf.position.y = -0.12 + l * 0.04;
      leaf.scale.z = 0.3;
      group.add(leaf);
    }

    /* ═══════════════════ TOMATO ═══════════════════ */
    const tomatoMat = new THREE.MeshStandardMaterial({
      color: 0xcc1c12, roughness: 0.28, metalness: 0.06,
      emissive: 0x3d0600, emissiveIntensity: 0.22,
    });
    for (let t = 0; t < 3; t++) {
      const tGeo = new THREE.SphereGeometry(1.65, 32, 16, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.16);
      const tomato = new THREE.Mesh(tGeo, tomatoMat);
      tomato.rotation.y = t * Math.PI * 0.67 + 0.5;
      tomato.scale.set(0.82, 1.0, 0.52);
      tomato.position.y = -0.15;
      tomato.castShadow = true;
      group.add(tomato);
    }

    /* ═══════════════════ PATTY ═══════════════════ */
    const pattyGeo = new THREE.CylinderGeometry(2.58, 2.46, 0.62, 72);
    const pPos = pattyGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const y = pPos.getY(i);
      if (y > 0.25) {
        const z = pPos.getZ(i); const x = pPos.getX(i);
        const grill = Math.abs(Math.sin(z * 2.6)) > 0.84 ? -0.07 : 0;
        const noise = Math.sin(x * 4.5) * Math.cos(z * 4.1) * 0.025;
        pPos.setY(i, y + grill + noise);
      }
    }
    pattyGeo.computeVertexNormals();
    const pattyMat = new THREE.MeshStandardMaterial({
      color: 0x180a05, roughness: 0.82, metalness: 0.08,
      emissive: 0x3a1005, emissiveIntensity: 0.28,
    });
    const patty = new THREE.Mesh(pattyGeo, pattyMat);
    patty.scale.z = 0.64;
    patty.position.y = -0.6;
    patty.castShadow = true;
    patty.receiveShadow = true;
    group.add(patty);

    /* ═══════════════════ BOTTOM BUN ═══════════════════ */
    const bunBotMat = new THREE.MeshStandardMaterial({
      color: 0xbd5210, roughness: 0.4, metalness: 0.02,
      emissive: 0x381200, emissiveIntensity: 0.18,
    });
    const bunBot = new THREE.Mesh(new THREE.CylinderGeometry(2.58, 2.44, 0.6, 72), bunBotMat);
    bunBot.scale.z = 0.66;
    bunBot.position.y = -1.15;
    bunBot.castShadow = true;
    bunBot.receiveShadow = true;
    group.add(bunBot);

    /* Toasted top of bottom bun */
    const toastMat = mat(0x5c2206, 0.65);
    const toast = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.09, 72), toastMat);
    toast.scale.z = 0.66;
    toast.position.y = -0.87;
    group.add(toast);

    /* ═══════════════════ PLATE ═══════════════════ */
    const plateMat = new THREE.MeshStandardMaterial({ color: 0x080504, roughness: 0.08, metalness: 0.92 });
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.06, 72), plateMat);
    plate.scale.z = 0.66;
    plate.position.y = -1.52;
    plate.receiveShadow = true;
    group.add(plate);

    /* ═══════════════════ EMBER PARTICLES ═══════════════════ */
    const PC = 80;
    const pGeo = new THREE.BufferGeometry();
    const pPos2 = new Float32Array(PC * 3);
    const pVel = new Float32Array(PC); // Y velocity
    for (let i = 0; i < PC; i++) {
      pPos2[i * 3] = (Math.random() - 0.5) * 10;
      pPos2[i * 3 + 1] = (Math.random() - 0.5) * 8 - 1;
      pPos2[i * 3 + 2] = (Math.random() - 0.5) * 6;
      pVel[i] = 0.005 + Math.random() * 0.012;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos2, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xff7020, size: 0.07, transparent: true, opacity: 0.75,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    /* ── ANIMATION ── */
    let ptrX = 0, ptrY = 0, frame = 0, rafId;

    const onResize = () => {
      const w = Math.max(1, mount.clientWidth);
      const h = Math.max(1, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const onPtr = (e) => {
      const r = mount.getBoundingClientRect();
      ptrX = ((e.clientX - r.left) / r.width - 0.5) * 0.75;
      ptrY = ((e.clientY - r.top) / r.height - 0.5) * 0.45;
    };

    const tick = () => {
      frame += 0.007;
      const scrollDelta = scrollRef.current * Math.PI * 2.2;
      const targetY = ptrX + scrollDelta + 0.25;
      group.rotation.y += (targetY - group.rotation.y) * 0.038;
      group.rotation.x += (-0.06 - ptrY - group.rotation.x) * 0.038;
      group.position.y = Math.sin(frame * 1.35) * 0.13;

      /* Key light breathe */
      keyLight.intensity = (88 + Math.sin(frame * 2.4) * 7) * intensity;
      underGlow.intensity = (20 + Math.sin(frame * 1.8 + 1) * 5) * intensity;

      /* Drift particles upward */
      const pa = pGeo.attributes.position;
      for (let i = 0; i < PC; i++) {
        const curY = pa.getY(i) + pVel[i];
        pa.setY(i, curY > 5 ? -4 : curY);
        pa.setX(i, pa.getX(i) + Math.sin(frame + i) * 0.002);
      }
      pa.needsUpdate = true;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    onResize();
    tick();
    window.addEventListener('resize', onResize);
    mount.addEventListener('pointermove', onPtr);

    return () => {
      window.removeEventListener('resize', onResize);
      mount.removeEventListener('pointermove', onPtr);
      cancelAnimationFrame(rafId);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    };
  }, [intensity]);

  return <div ref={mountRef} className={`three-burger-scene ${className}`} aria-hidden="true" />;
}

export default ThreeBurgerScene;

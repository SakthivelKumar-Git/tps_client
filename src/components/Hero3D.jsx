import React, { useRef, useState, useMemo, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, ContactShadows, OrbitControls, Float } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCw, Image as ImageIcon } from 'lucide-react';

// Procedural crisp dial texture for the analog pressure gauge
function createGaugeDialTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Crisp white dial face
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.arc(256, 256, 248, 0, Math.PI * 2);
  ctx.fill();

  // Outer fine ring
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 256, 238, 0, Math.PI * 2);
  ctx.stroke();

  // Blue operating arc & red max pressure arc
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#0757C8';
  ctx.beginPath();
  ctx.arc(256, 256, 185, Math.PI * 0.75, Math.PI * 1.85);
  ctx.stroke();

  ctx.strokeStyle = '#DC2626';
  ctx.beginPath();
  ctx.arc(256, 256, 185, Math.PI * 1.85, Math.PI * 2.25);
  ctx.stroke();

  // Radial tick marks & numbers (0 - 10 BAR)
  ctx.save();
  ctx.translate(256, 256);
  for (let i = 0; i <= 40; i++) {
    const angle = Math.PI * 0.75 + (i / 40) * (Math.PI * 1.5);
    const isMajor = i % 4 === 0;
    const r1 = isMajor ? 156 : 168;
    const r2 = 192;
    ctx.strokeStyle = i >= 32 ? '#DC2626' : '#1E293B';
    ctx.lineWidth = isMajor ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * r1, Math.sin(angle) * r1);
    ctx.lineTo(Math.cos(angle) * r2, Math.sin(angle) * r2);
    ctx.stroke();

    if (isMajor) {
      const label = (i / 4).toString();
      const tr = 128;
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 26px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, Math.cos(angle) * tr, Math.sin(angle) * tr);
    }
  }
  ctx.restore();

  // Gauge unit label
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 24px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BAR', 256, 338);
  ctx.fillStyle = '#0757C8';
  ctx.font = '600 18px Inter, sans-serif';
  ctx.fillText('PSI × 14.5', 256, 366);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Procedural subtle membrane control pad texture on top of drive box
function createControlPanelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#181B21';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle recessed panel border
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 464, 464);

  // Pressure indicator bar LEDs
  const leds = 5;
  for (let i = 0; i < leds; i++) {
    const x = 110 + i * 72;
    const y = 175;
    ctx.fillStyle = i < 4 ? '#38BDF8' : '#334155';
    ctx.beginPath();
    ctx.roundRect(x, y, 42, 16, 6);
    ctx.fill();
  }

  // Up / Down / Power circular touch pads
  const drawButton = (cx, cy, stroke) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.stroke();
  };
  drawButton(140, 340, '#64748B');
  drawButton(256, 340, '#10B981');
  drawButton(372, 340, '#64748B');

  // Status dot
  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.arc(256, 105, 10, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Soft spherical radial droplet texture for natural water spray
function createDropletTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(26, 24, 2, 32, 32, 28);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  grad.addColorStop(0.35, 'rgba(186, 230, 253, 0.85)');
  grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.45)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

// Realistic water flow (inlet suction stream + pressurized discharge spray)
function FlowingWaterEffect() {
  const dropletCount = 240;
  const pointsRef = useRef();
  const jetOutRef = useRef();
  const jetInRef = useRef();

  const dropletTex = useMemo(() => createDropletTexture(), []);

  // Curved suction & discharge tubes
  const { inletGeo, outletGeo } = useMemo(() => {
    const inCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.35, -0.58, 0.52),
      new THREE.Vector3(1.65, -0.34, 0.25),
      new THREE.Vector3(1.06, -0.15, 0.02)
    ]);
    const outCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.55, 0.46, 0.26),
      new THREE.Vector3(1.15, 0.38, 0.62),
      new THREE.Vector3(1.85, 0.14, 0.98),
      new THREE.Vector3(2.48, -0.26, 1.32)
    ]);

    return {
      inletGeo: new THREE.TubeGeometry(inCurve, 28, 0.075, 16, false),
      outletGeo: new THREE.TubeGeometry(outCurve, 32, 0.09, 18, false)
    };
  }, []);

  const [positions, seeds] = useMemo(() => {
    const pos = new Float32Array(dropletCount * 3);
    const sd = new Float32Array(dropletCount * 3);
    for (let i = 0; i < dropletCount; i++) {
      sd[i * 3] = Math.random(); // phase
      sd[i * 3 + 1] = (Math.random() - 0.5) * 0.18; // radial spread X/Z
      sd[i * 3 + 2] = (Math.random() - 0.5) * 0.18; // radial spread Y
    }
    return [pos, sd];
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Subtle shimmer on water jet core
    if (jetOutRef.current) {
      jetOutRef.current.scale.y = 1 + Math.sin(t * 14) * 0.035;
      jetOutRef.current.scale.z = 1 + Math.cos(t * 12) * 0.035;
    }
    if (jetInRef.current) {
      jetInRef.current.scale.y = 1 + Math.cos(t * 10) * 0.025;
    }

    if (!pointsRef.current) return;
    const arr = pointsRef.current.geometry.attributes.position.array;

    for (let i = 0; i < dropletCount; i++) {
      const isOutlet = i >= 60;
      const speed = isOutlet ? 1.15 : 0.75;
      const u = (seeds[i * 3] + t * speed) % 1;
      const s1 = seeds[i * 3 + 1];
      const s2 = seeds[i * 3 + 2];

      if (!isOutlet) {
        // Suction stream into front port
        arr[i * 3] = 2.35 - u * 1.3;
        arr[i * 3 + 1] = -0.58 + u * 0.43 + s2 * (1 - u) * 0.4;
        arr[i * 3 + 2] = 0.52 - u * 0.5 + s1 * (1 - u) * 0.4;
      } else {
        // Pressurized turbulent spray from discharge port with subtle gravity drop
        const spread = 0.35 + u * 1.85;
        arr[i * 3] = 0.55 + u * 2.05 + s1 * spread * 0.65;
        arr[i * 3 + 1] = 0.46 - u * u * 0.85 + s2 * spread * 1.15 + Math.sin(u * 9 + t * 5) * 0.03;
        arr[i * 3 + 2] = 0.26 + u * 1.15 + s1 * spread * 0.9;
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  const waterMaterialProps = {
    color: '#7DD3FC',
    transparent: true,
    opacity: 0.46,
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.55,
    thickness: 0.4,
    ior: 1.333,
    depthWrite: false
  };

  return (
    <group>
      {/* Suction inlet flowing column */}
      <mesh ref={jetInRef} geometry={inletGeo}>
        <meshPhysicalMaterial {...waterMaterialProps} opacity={0.42} />
      </mesh>

      {/* Pressurized outlet jet */}
      <mesh ref={jetOutRef} geometry={outletGeo}>
        <meshPhysicalMaterial {...waterMaterialProps} opacity={0.5} />
      </mesh>

      {/* Spray mist & water droplets */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={dropletCount}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          map={dropletTex}
          size={0.11}
          transparent
          opacity={0.85}
          depthWrite={false}
          color="#BAE6FD"
        />
      </points>

      {/* Subtle cool blue glow illuminating the water spray */}
      <pointLight position={[1.45, 0.25, 0.95]} intensity={1.4} distance={2.8} color="#38BDF8" />
    </group>
  );
}

// High-detail 3D Booster Pump Assembly modeled after the reference CMBE booster unit
function BoosterPumpModel({ mousePos }) {
  const rootRef = useRef();
  const needleRef = useRef();

  const gaugeTex = useMemo(() => createGaugeDialTexture(), []);
  const panelTex = useMemo(() => createControlPanelTexture(), []);

  // Lathe geometry for realistic domed charcoal-grey expansion tank
  const tankGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.12, 0.0),
      new THREE.Vector2(0.32, 0.06),
      new THREE.Vector2(0.4, 0.16),
      new THREE.Vector2(0.41, 0.52),
      new THREE.Vector2(0.395, 0.545), // subtle rolled center seam
      new THREE.Vector2(0.41, 0.57),
      new THREE.Vector2(0.41, 0.92),
      new THREE.Vector2(0.39, 1.03),
      new THREE.Vector2(0.24, 1.11),
      new THREE.Vector2(0.0, 1.12)
    ];
    return new THREE.LatheGeometry(pts, 40);
  }, []);

  // Materials
  const materials = useMemo(() => ({
    blackMotor: new THREE.MeshStandardMaterial({
      color: '#181B20',
      metalness: 0.45,
      roughness: 0.48
    }),
    redHousing: new THREE.MeshPhysicalMaterial({
      color: '#C81E24',
      metalness: 0.16,
      roughness: 0.28,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2
    }),
    stainlessSteel: new THREE.MeshStandardMaterial({
      color: '#DCE2E8',
      metalness: 0.92,
      roughness: 0.2
    }),
    castStainless: new THREE.MeshStandardMaterial({
      color: '#C7D0DA',
      metalness: 0.84,
      roughness: 0.3
    }),
    greyTank: new THREE.MeshStandardMaterial({
      color: '#434954',
      metalness: 0.5,
      roughness: 0.38
    }),
    darkCap: new THREE.MeshStandardMaterial({
      color: '#1E222A',
      metalness: 0.2,
      roughness: 0.6
    }),
    brass: new THREE.MeshStandardMaterial({
      color: '#D4A857',
      metalness: 0.88,
      roughness: 0.24
    })
  }), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (rootRef.current) {
      // Base 3/4 orientation + very gentle rotation + mouse parallax
      const targetY = -0.62 + Math.sin(t * 0.35) * 0.09 + mousePos.current.x * 0.14;
      const targetX = 0.04 + mousePos.current.y * 0.07;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetY, 0.05);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetX, 0.05);
    }
    if (needleRef.current) {
      // Subtle live operating pressure needle flutter around 5 Bar
      needleRef.current.rotation.z = -0.35 + Math.sin(t * 7.5) * 0.025;
    }
  });

  return (
    <group ref={rootRef} position={[-0.18, -0.35, 0]} scale={0.96}>
      {/* === 1. MOUNTING BASEPLATE === */}
      <group position={[-0.12, -0.58, 0]}>
        <mesh material={materials.blackMotor} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.07, 0.92]} />
        </mesh>
        {/* Front & back mounting bolt heads */}
        {[
          [-0.65, 0.05, 0.36],
          [-0.65, 0.05, -0.36],
          [0.55, 0.05, 0.36],
          [0.55, 0.05, -0.36]
        ].map((pos, idx) => (
          <mesh key={idx} position={pos} material={materials.stainlessSteel}>
            <cylinderGeometry args={[0.032, 0.032, 0.04, 6]} />
          </mesh>
        ))}
      </group>

      {/* === 2. BLACK RIBBED ELECTRIC MOTOR === */}
      <group position={[-0.48, -0.15, 0]}>
        {/* Main motor cylinder */}
        <mesh rotation={[0, 0, Math.PI / 2]} material={materials.blackMotor} castShadow>
          <cylinderGeometry args={[0.36, 0.36, 1.05, 32]} />
        </mesh>
        {/* Motor cooling fins */}
        {[-0.4, -0.28, -0.16, -0.04, 0.08, 0.2, 0.32].map((x, i) => (
          <mesh key={i} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.blackMotor}>
            <cylinderGeometry args={[0.4, 0.4, 0.028, 32]} />
          </mesh>
        ))}
        {/* Rear rounded fan cowl */}
        <mesh position={[-0.58, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.blackMotor} castShadow>
          <cylinderGeometry args={[0.31, 0.36, 0.2, 32]} />
        </mesh>
        {/* Motor support pedestal */}
        <mesh position={[0, -0.34, 0]} material={materials.blackMotor}>
          <boxGeometry args={[0.72, 0.22, 0.48]} />
        </mesh>
      </group>

      {/* === 3. RED & BLACK ELECTRONIC DRIVE CONTROLLER BOX === */}
      <group position={[-0.44, 0.28, 0]}>
        {/* Lower black junction collar */}
        <mesh position={[0, -0.13, 0]} material={materials.blackMotor} castShadow>
          <boxGeometry args={[1.1, 0.14, 0.78]} />
        </mesh>
        {/* Red outer curved/chamfered housing */}
        <mesh position={[0, 0.06, 0]} material={materials.redHousing} castShadow>
          <boxGeometry args={[1.14, 0.28, 0.82]} />
        </mesh>
        {/* Red rounded front face edge */}
        <mesh position={[0.55, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.redHousing} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 0.82, 20]} />
        </mesh>
        {/* Black central top cap */}
        <mesh position={[-0.02, 0.21, 0]} material={materials.blackMotor} castShadow>
          <boxGeometry args={[1.08, 0.1, 0.6]} />
        </mesh>
        {/* Slanted control membrane pad */}
        <mesh position={[0.2, 0.265, 0]} rotation={[0, 0, -0.06]}>
          <boxGeometry args={[0.42, 0.015, 0.42]} />
          <meshStandardMaterial map={panelTex} roughness={0.35} metalness={0.2} />
        </mesh>
      </group>

      {/* === 4. BRUSHED STAINLESS STEEL MULTISTAGE PUMP BODY === */}
      <group position={[0.46, -0.14, 0]}>
        {/* Main stainless barrel */}
        <mesh rotation={[0, 0, Math.PI / 2]} material={materials.stainlessSteel} castShadow>
          <cylinderGeometry args={[0.37, 0.37, 0.82, 36]} />
        </mesh>
        {/* Rear transition ring */}
        <mesh position={[-0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.blackMotor}>
          <cylinderGeometry args={[0.38, 0.38, 0.08, 32]} />
        </mesh>
        {/* 4 Stainless tie bolts */}
        {[
          [0, 0.34, 0.34],
          [0, 0.34, -0.34],
          [0, -0.34, 0.34],
          [0, -0.34, -0.34]
        ].map((pos, idx) => (
          <mesh key={idx} position={pos} rotation={[0, 0, Math.PI / 2]} material={materials.stainlessSteel}>
            <cylinderGeometry args={[0.02, 0.02, 0.88, 12]} />
          </mesh>
        ))}

        {/* === 5. BLACK FRONT END-CAP & SUCTION INLET === */}
        <group position={[0.46, 0, 0]}>
          <mesh material={materials.blackMotor} castShadow>
            <boxGeometry args={[0.14, 0.72, 0.72]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.blackMotor} castShadow>
            <cylinderGeometry args={[0.41, 0.41, 0.14, 32]} />
          </mesh>
          {/* 4 Chrome socket bolts on corners */}
          {[
            [0.075, 0.26, 0.26],
            [0.075, 0.26, -0.26],
            [0.075, -0.26, 0.26],
            [0.075, -0.26, -0.26]
          ].map((pos, idx) => (
            <mesh key={idx} position={pos} rotation={[0, 0, Math.PI / 2]} material={materials.stainlessSteel}>
              <cylinderGeometry args={[0.038, 0.038, 0.03, 12]} />
            </mesh>
          ))}
          {/* Upper priming plug */}
          <mesh position={[0.08, 0.17, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.stainlessSteel}>
            <cylinderGeometry args={[0.065, 0.065, 0.04, 6]} />
          </mesh>
          {/* Lower Suction Inlet Collar (1" NPT) */}
          <mesh position={[0.1, -0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.stainlessSteel}>
            <cylinderGeometry args={[0.125, 0.135, 0.16, 24]} />
          </mesh>
        </group>
      </group>

      {/* === 6. STAINLESS 5-WAY MANIFOLD TEE & SENSOR === */}
      <group position={[0.5, 0.46, 0]}>
        {/* Vertical riser neck from pump barrel */}
        <mesh position={[0, -0.2, 0]} material={materials.castStainless} castShadow>
          <cylinderGeometry args={[0.11, 0.125, 0.28, 24]} />
        </mesh>
        {/* Central 5-way block */}
        <mesh material={materials.castStainless} castShadow>
          <boxGeometry args={[0.26, 0.26, 0.26]} />
        </mesh>
        {/* Discharge outlet port pointing front-right (+Z / +X) */}
        <mesh position={[0.05, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]} material={materials.stainlessSteel} castShadow>
          <cylinderGeometry args={[0.115, 0.12, 0.2, 24]} />
        </mesh>
        {/* Pressure transmitter / sensor on right/back side */}
        <group position={[-0.2, 0.02, -0.02]} rotation={[0, 0, Math.PI / 2]}>
          <mesh material={materials.stainlessSteel}>
            <cylinderGeometry args={[0.055, 0.055, 0.18, 16]} />
          </mesh>
          <mesh position={[0, 0.12, 0]} material={materials.blackMotor}>
            <boxGeometry args={[0.09, 0.1, 0.09]} />
          </mesh>
        </group>

        {/* === 7. ANALOG PRESSURE GAUGE (LEFT PORT) === */}
        <group position={[-0.12, 0.02, 0.24]} rotation={[0, 0.25, 0]}>
          {/* Brass stem */}
          <mesh position={[0.04, 0, -0.08]} rotation={[Math.PI / 2, 0, 0]} material={materials.brass}>
            <cylinderGeometry args={[0.032, 0.032, 0.14, 16]} />
          </mesh>
          {/* Steel bezel housing */}
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.stainlessSteel} castShadow>
            <cylinderGeometry args={[0.175, 0.175, 0.08, 32]} />
          </mesh>
          {/* Dial face */}
          <mesh position={[0, 0, 0.041]} rotation={[0, 0, 0]}>
            <circleGeometry args={[0.155, 32]} />
            <meshBasicMaterial map={gaugeTex} />
          </mesh>
          {/* Animated gauge needle */}
          <group ref={needleRef} position={[0, 0, 0.044]}>
            <mesh position={[0, 0.045, 0]}>
              <boxGeometry args={[0.012, 0.11, 0.004]} />
              <meshBasicMaterial color="#0F172A" />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.008, 16]} />
              <meshBasicMaterial color="#DC2626" />
            </mesh>
          </group>
          {/* Glossy glass lens */}
          <mesh position={[0, 0, 0.046]}>
            <circleGeometry args={[0.16, 32]} />
            <meshPhysicalMaterial
              color="#FFFFFF"
              transparent
              opacity={0.18}
              roughness={0.05}
              clearcoat={1}
            />
          </mesh>
        </group>

        {/* === 8. MATTE CHARCOAL-GREY PRESSURE EXPANSION TANK === */}
        <group position={[0, 0.18, 0]}>
          {/* Stainless union nut */}
          <mesh position={[0, -0.03, 0]} material={materials.stainlessSteel}>
            <cylinderGeometry args={[0.095, 0.095, 0.08, 6]} />
          </mesh>
          {/* Lathe tank vessel */}
          <mesh geometry={tankGeo} material={materials.greyTank} castShadow receiveShadow />
          {/* Top black air-valve cap */}
          <mesh position={[0, 1.13, 0]} material={materials.darkCap} castShadow>
            <cylinderGeometry args={[0.11, 0.15, 0.09, 24]} />
          </mesh>
        </group>
      </group>

      {/* === 9. FLOWING WATER STREAMS === */}
      <FlowingWaterEffect />
    </group>
  );
}

export default function Hero3D() {
  const containerRef = useRef(null);
  const mousePos = useRef({ x: 0, y: 0 });
  const [viewMode, setViewMode] = useState('3d');
  const [webGLFailed, setWebGLFailed] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setPrefersReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }

    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handlePointerMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mousePos.current = {
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2
    };
  };

  const handlePointerLeave = () => {
    mousePos.current = { x: 0, y: 0 };
  };

  const showFallbackImage = viewMode === 'photo' || webGLFailed || prefersReducedMotion;

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full h-[380px] sm:h-[460px] lg:h-[560px] flex items-center justify-center"
    >
      {/* Subtle studio blue radial aura behind pump */}
      <div
        className="absolute inset-4 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 52% 48%, rgba(22, 133, 232, 0.16) 0%, rgba(7, 87, 200, 0.05) 45%, rgba(255, 255, 255, 0) 72%)'
        }}
      />

      {/* Minimal View Mode Toggle */}
      {!webGLFailed && !prefersReducedMotion && (
        <button
          type="button"
          onClick={() => setViewMode((m) => (m === '3d' ? 'photo' : '3d'))}
          className="absolute bottom-3 right-3 z-20 inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-white/85 hover:bg-white backdrop-blur-md border border-slate-200/80 text-[11px] font-medium text-brand-slate hover:text-brand-blue shadow-sm transition-all"
          title="Switch between interactive 3D model and studio reference"
        >
          {viewMode === '3d' ? (
            <>
              <ImageIcon className="w-3.5 h-3.5 text-brand-blue" />
              <span>Reference View</span>
            </>
          ) : (
            <>
              <RotateCw className="w-3.5 h-3.5 text-brand-orange" />
              <span>3D Interactive</span>
            </>
          )}
        </button>
      )}

      {showFallbackImage ? (
        <div className="relative w-full h-full flex items-center justify-center p-4">
          <img
            src="/assets/images/booster-pump-ref.png"
            alt="True Power Solutions Pressure Booster Pump System"
            className="max-h-full max-w-full object-contain drop-shadow-2xl select-none"
          />
        </div>
      ) : (
        <Suspense
          fallback={
            <div className="relative w-full h-full flex items-center justify-center p-4">
              <img
                src="/assets/images/booster-pump-ref.png"
                alt="Loading 3D Pressure Booster Pump"
                className="max-h-full max-w-full object-contain opacity-90"
              />
            </div>
          }
        >
          <Canvas
            shadows
            dpr={[1, 1.75]}
            frameloop={isVisible ? 'always' : 'demand'}
            camera={{ position: [2.55, 1.15, 3.05], fov: 35 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            onError={() => setWebGLFailed(true)}
            className="w-full h-full cursor-grab active:cursor-grabbing"
          >
            {/* Studio Lighting */}
            <ambientLight intensity={0.65} />
            <directionalLight
              position={[4, 6, 5]}
              intensity={1.6}
              castShadow
              shadow-mapSize={[1024, 1024]}
              color="#FFFFFF"
            />
            <directionalLight position={[-4, 3, -2]} intensity={0.85} color="#DBEAFE" />
            <directionalLight position={[1, -2, 4]} intensity={0.4} color="#F8FAFC" />

            {/* Procedural Studio Softbox Environment (zero external network dependency) */}
            <Environment resolution={256}>
              <Lightformer form="rect" intensity={2.2} position={[0, 5, 2]} scale={[8, 4, 1]} rotation={[Math.PI / 2, 0, 0]} color="#FFFFFF" />
              <Lightformer form="rect" intensity={1.6} position={[5, 2, 3]} scale={[4, 4, 1]} rotation={[0, -Math.PI / 3, 0]} color="#EFF6FF" />
              <Lightformer form="rect" intensity={1.2} position={[-5, 2, -2]} scale={[5, 3, 1]} rotation={[0, Math.PI / 2, 0]} color="#FFFFFF" />
              <Lightformer form="ring" intensity={0.9} position={[0, 1, 5]} scale={3} color="#E0F2FE" />
            </Environment>

            <Float speed={1.2} rotationIntensity={0.05} floatIntensity={0.14}>
              <BoosterPumpModel mousePos={mousePos} />
            </Float>

            <ContactShadows
              position={[0, -0.96, 0]}
              opacity={0.28}
              scale={6.5}
              blur={2.4}
              far={2.5}
              color="#082B55"
            />

            <OrbitControls
              enableZoom={false}
              enablePan={false}
              enableDamping
              dampingFactor={0.06}
              maxPolarAngle={Math.PI / 2 + 0.05}
              minPolarAngle={Math.PI / 4}
              rotateSpeed={0.55}
            />
          </Canvas>
        </Suspense>
      )}
    </div>
  );
}

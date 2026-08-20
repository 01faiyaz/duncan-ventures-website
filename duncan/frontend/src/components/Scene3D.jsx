import { useRef, useMemo, useEffect, useState, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Environment } from "@react-three/drei";
import * as THREE from "three";

const useScrollProgress = () => {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let raf;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(h > 0 ? window.scrollY / h : 0);
        raf = null;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return progress;
};

/* ── Architectural glass shards — the only geometry in the scene.
     Kept tall and narrow so they never read as a stray flat shape
     when rotating (unlike a wide box viewed edge-on). ── */
const Shards = ({ scroll }) => {
  const group = useRef();
  const shards = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 1.3 - Math.PI * 0.65;
      const radius = 12 + Math.sin(i * 2.1) * 2;
      arr.push({
        pos: [
          Math.sin(angle) * radius,
          (Math.random() - 0.5) * 2,
          -Math.cos(angle) * radius - 9,
        ],
        rot: [0, -angle + Math.PI, (Math.random() - 0.5) * 0.06],
        scale: [0.5 + Math.random() * 0.25, 2.8 + Math.random() * 2.6, 0.13],
        shade: i % 3,
      });
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.rotation.y = scroll.current * -0.5 + Math.sin(t * 0.09) * 0.01;
    group.current.position.z = scroll.current * 3.5;
    group.current.position.y = -scroll.current * 0.6;
  });

  return (
    <group ref={group}>
      {shards.map((s, i) => (
        <Float key={i} speed={0.3 + (i % 3) * 0.1} rotationIntensity={0.06} floatIntensity={0.12}>
          <mesh position={s.pos} rotation={s.rot} scale={s.scale} castShadow receiveShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshPhysicalMaterial
              color={s.shade === 0 ? "#d8d2ca" : s.shade === 1 ? "#c4baae" : "#e0dcd6"}
              metalness={0.4}
              roughness={0.15}
              clearcoat={1}
              clearcoatRoughness={0.05}
              envMapIntensity={1.3}
              reflectivity={0.85}
              transparent
              opacity={0.85}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
};

/* ── Bronze accent ring — signature element, thin torus never
     reads as a solid shape from any angle ── */
const BronzeRing = ({ scroll }) => {
  const ref = useRef();
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.x = Math.PI / 2.4 + scroll.current * 0.45;
    ref.current.rotation.z = state.clock.elapsedTime * 0.03;
  });
  return (
    <mesh ref={ref} position={[5, 0.5, -18]}>
      <torusGeometry args={[2.6, 0.055, 32, 120]} />
      <meshStandardMaterial
        color="#C05C35"
        emissive="#C05C35"
        emissiveIntensity={0.3}
        metalness={0.95}
        roughness={0.1}
      />
    </mesh>
  );
};

const SecondaryRing = ({ scroll }) => {
  const ref = useRef();
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.x = -Math.PI / 3 + scroll.current * -0.35;
    ref.current.rotation.y = state.clock.elapsedTime * 0.022;
  });
  return (
    <mesh ref={ref} position={[-6, 1.5, -20]}>
      <torusGeometry args={[1.5, 0.028, 24, 80]} />
      <meshStandardMaterial
        color="#C05C35"
        emissive="#C05C35"
        emissiveIntensity={0.18}
        metalness={0.9}
        roughness={0.15}
      />
    </mesh>
  );
};

const CameraRig = ({ scroll }) => {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3());
  const currentPos = useRef({ x: 0, y: 0.3, z: 5 });

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const s = scroll.current;
    const tx = Math.sin(t * 0.05) * 0.2 + s * 0.9;
    const ty = 0.4 - s * 0.45 + Math.sin(t * 0.08) * 0.06;
    const tz = 5 - s * 2;

    currentPos.current.x += (tx - currentPos.current.x) * 0.022;
    currentPos.current.y += (ty - currentPos.current.y) * 0.022;
    currentPos.current.z += (tz - currentPos.current.z) * 0.022;

    camera.position.set(currentPos.current.x, currentPos.current.y, currentPos.current.z);
    target.current.set(s * 0.25, -s * 0.25, -14);
    camera.lookAt(target.current);
  });
  return null;
};

const Contents = () => {
  const scroll = useRef(0);
  const progress = useScrollProgress();
  useEffect(() => { scroll.current = progress; }, [progress]);

  return (
    <>
      <fog attach="fog" args={["#F7F5F1", 15, 40]} />
      <color attach="background" args={["#FAFAF7"]} />

      <directionalLight
        position={[10, 12, 6]}
        intensity={2}
        color="#FFF2E0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0001}
      />
      <directionalLight position={[-8, 5, 4]} intensity={0.55} color="#D8E0EC" />
      <directionalLight position={[0, -4, 6]} intensity={0.35} color="#F4DDC0" />
      <ambientLight intensity={0.42} color="#FFF8F0" />
      <pointLight position={[5, 1, -16]} intensity={2.2} color="#C05C35" distance={22} decay={2} />
      <pointLight position={[-6, 2, -18]} intensity={1.3} color="#C05C35" distance={18} decay={2} />

      <Suspense fallback={null}>
        <Environment preset="city" background={false} />
      </Suspense>

      <CameraRig scroll={scroll} />
      <Shards scroll={scroll} />
      <BronzeRing scroll={scroll} />
      <SecondaryRing scroll={scroll} />
    </>
  );
};

const Scene3D = () => {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none" style={{ background: "#FAFAF7" }}>
      <Canvas
        camera={{ position: [0, 0.3, 5], fov: 55, near: 0.1, far: 100 }}
        dpr={[1, 1.5]}
        shadows="soft"
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
      >
        <Suspense fallback={null}>
          <Contents />
        </Suspense>
      </Canvas>
      {/* Strong vignette — keeps content areas clean regardless of scroll position */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 0%, rgba(250,250,247,0.35) 45%, rgba(250,250,247,0.8) 100%)",
        }}
      />
    </div>
  );
};

export default Scene3D;

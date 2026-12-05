import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Environment } from "@react-three/drei";
import { useRef, useEffect, useMemo, Suspense } from "react";
import * as THREE from "three";

function PlanetModel({ isVisible, isMobile }) {
  const groupRef = useRef();
  const ringRef = useRef();
  const goldBallRef = useRef();
  const canMoveBall = useRef(false);
  const settled = useRef(false);

  const { scene } = useGLTF("/models/Planet.glb");
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  const target = useMemo(
    () =>
      new THREE.Vector3(
        -0.6470320224761963,
        -1.0304659605026245,
        -0.7236542701721191
      ),
    []
  );

  const baseRotation = useMemo(
    () => new THREE.Euler(0, Math.PI, -Math.PI),
    []
  );

  useEffect(() => {
    canMoveBall.current = false;
    settled.current = false;
    ringRef.current = null;
    goldBallRef.current = null;

    clonedScene.traverse((obj) => {
      if (obj.name === "Sphere2") {
        goldBallRef.current = obj;
        obj.position.set(0, 0, 0);
      }

      if (obj.name === "Ring") {
        ringRef.current = obj;
      }
    });

    const timer = setTimeout(() => {
      canMoveBall.current = true;
    }, 700);

    return () => {
      clearTimeout(timer);
      canMoveBall.current = false;
      settled.current = false;
    };
  }, [clonedScene]);

  const startY = 5;
  const targetY = 0;
  // Slightly slower spin on mobile keeps GPU load down without looking different
  const RING_SPIN_SPEED = isMobile ? 0.8 : 1.0;

  // Smaller / repositioned on narrow viewports so the model doesn't get
  // cropped by the taller, narrower aspect ratio of a phone screen.
  const scale = isMobile ? 1.15 : 1.7;
  const groupPosition = isMobile ? [0, startY, 0] : [0, startY, 0];

  useFrame((_, delta) => {
    if (!isVisible) return;

    const group = groupRef.current;
    if (!group) return;

    const t = performance.now() * 0.001;

    group.position.y += (targetY - group.position.y) * 0.035;

    const floatY = targetY + Math.sin(t * 0.65) * 0.22;
    const swayY = Math.sin(t * 0.28) * 0.06;
    const swayX = Math.cos(t * 0.22) * 0.025;
    const swayZ = Math.sin(t * 0.18) * 0.012;

    group.position.y += (floatY - group.position.y) * 0.04;

    const targetRotY = baseRotation.y + swayY;
    const targetRotX = baseRotation.x + swayX;
    const targetRotZ = baseRotation.z + swayZ;

    group.rotation.y += (targetRotY - group.rotation.y) * 0.03;
    group.rotation.x += (targetRotX - group.rotation.x) * 0.03;
    group.rotation.z += (targetRotZ - group.rotation.z) * 0.03;

    if (goldBallRef.current && canMoveBall.current && !settled.current) {
      const ball = goldBallRef.current;
      ball.position.lerp(target, 0.03);

      if (ball.position.distanceTo(target) < 0.01) {
        ball.position.copy(target);
        settled.current = true;
      }
    }

    if (ringRef.current) {
      ringRef.current.rotateY(RING_SPIN_SPEED * delta);
    }
  });

  return (
    <group
      ref={groupRef}
      scale={scale}
      position={groupPosition}
      rotation={[baseRotation.x, baseRotation.y, baseRotation.z]}
    >
      <primitive object={clonedScene} />
    </group>
  );
}

useGLTF.preload("/models/Planet.glb");

/*
  The whole 3D scene lives in this module so that three.js / drei / the
  18 MB model are only pulled in by a separate, lazily-loaded chunk. The hero
  text and layout paint without waiting for any of it.

  frameloop: while the hero is scrolled out of view, the canvas used to keep
  re-drawing the full scene every frame (useFrame only skipped the animation
  maths, not the render). "never" stops the draw entirely; it resumes the
  moment the hero is visible again. Nothing on screen changes.
*/
export default function HeroCanvas({ isVisible, isMobile }) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      gl={{ powerPreference: "high-performance", antialias: !isMobile }}
      camera={{ position: [0, 0, 8], fov: isMobile ? 45 : 40 }}
    >
      <ambientLight intensity={2} />
      <directionalLight position={[5, 5, 5]} intensity={3} />
      {/* Lower-res environment on mobile: same look, lighter GPU/network cost */}
      <Environment preset="city" resolution={isMobile ? 128 : 256} />
      <Suspense fallback={null}>
        <PlanetModel isVisible={isVisible} isMobile={isMobile} />
      </Suspense>
    </Canvas>
  );
}

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { useEffect, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { BottleMesh } from "./Bottle";
import { useAura, variantById } from "@/lib/aura-store";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const MOMENTS = [
  { id: "morning", label: "01 / Morning", heading: "the first light", copy: "A slower start. A little more intention." },
  { id: "midday", label: "02 / Midday", heading: "find your rhythm", copy: "Little pauses make room for better moments." },
  { id: "evening", label: "03 / Evening", heading: "leave room to unwind", copy: "A little calm at the end of every day." },
] as const;

const MOMENT_POSES = [
  { x: 0.08, y: 0.02, scale: 0.94, ry: -0.12, rz: -0.055 },
  { x: -0.08, y: 0.08, scale: 0.98, ry: 0.08, rz: 0.025 },
  { x: 0.03, y: -0.06, scale: 0.92, ry: 0.18, rz: -0.035 },
] as const;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

function JourneyBottle({
  progress,
  activeIndex,
}: {
  progress: MutableRefObject<number>;
  activeIndex: MutableRefObject<number>;
}) {
  const variant = useAura((state) => variantById(state.variant));
  const reduced = useReducedMotion();
  const groupRef = useRef<THREE.Group>(null);
  const { size, viewport } = useThree();

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const journey = reduced ? activeIndex.current : progress.current * 2;
    const segment = Math.min(1, Math.floor(journey));
    const blend = reduced ? (activeIndex.current === 2 ? 1 : 0) : smooth(clamp(journey - segment, 0, 1));
    const from = MOMENT_POSES[segment] ?? { x: 0, y: 0, scale: 0.92, ry: 0, rz: 0 };
    const to = MOMENT_POSES[segment + 1] ?? from;
    const mix = (a: number, b: number) => a + (b - a) * blend;
    const mobile = size.width < 768;
    const scale = (mobile ? 0.72 : 0.92) * mix(from.scale, to.scale);
    const stageX = mobile ? 0 : viewport.width * 0.27 + mix(from.x, to.x);
    const stageY = mix(from.y, to.y);
    const motion = reduced ? 0 : 1;
    const damping = reduced ? 1 : 1 - Math.exp(-5.5 * Math.min(delta, 0.05));

    group.position.x += (stageX - group.position.x) * damping;
    group.position.y += (stageY + Math.sin(state.clock.elapsedTime * 0.62) * 0.025 * motion - group.position.y) * damping;
    group.scale.setScalar(scale);
    group.rotation.y += (mix(from.ry, to.ry) - group.rotation.y) * damping;
    group.rotation.z += (mix(from.rz, to.rz) - group.rotation.z) * damping;
  });

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 5]} intensity={1.75} castShadow />
      <directionalLight position={[-4, 3, -3]} intensity={0.7} color="#FFE6D6" />
      <directionalLight position={[1, -2, 3]} intensity={0.3} color="#DCEBFA" />
      <group ref={groupRef}>
        <group position={[0, -1.86, 0]}>
          <BottleMesh body={variant.body} cap={variant.cap} />
        </group>
        <ContactShadows position={[0, -1.87, 0]} scale={2.8} blur={2.2} opacity={0.25} far={1.5} color="#422533" />
      </group>
    </>
  );
}

export function EverydayAura({ webgl = true }: { webgl?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const activeRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const variantId = useAura((state) => state.variant);

  useEffect(() => {
    const update = () => {
      const section = sectionRef.current;
      if (!section) return;
      const scrollable = Math.max(section.offsetHeight - window.innerHeight, 1);
      const nextProgress = clamp(-section.getBoundingClientRect().top / scrollable, 0, 1);
      const nextIndex = Math.min(MOMENTS.length - 1, Math.floor(nextProgress * MOMENTS.length));
      progress.current = nextProgress;
      if (nextIndex !== activeRef.current) {
        activeRef.current = nextIndex;
        setActiveIndex(nextIndex);
      }
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const moment = MOMENTS[activeIndex] ?? { id: "morning", label: "01 / Morning", heading: "the first light", copy: "A slower start. A little more intention." };

  return (
    <section
      ref={sectionRef}
      data-scene="final"
      id="everyday-aura"
      className={`day-story day-story--${moment.id}`}
      aria-label="A day, carried lightly"
    >
      <div className="day-story-sticky">
        <div className="day-story-light" aria-hidden="true" />
        <div className="day-story-header">
          <span>A DAY, CARRIED LIGHTLY.</span>
          <span className="day-story-count">{String(activeIndex + 1).padStart(2, "0")} / 03</span>
        </div>

        <div className="day-story-bottle-layer" aria-hidden="true">
          {webgl ? (
            <Canvas camera={{ position: [0, 0, 8], fov: 40 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
              <JourneyBottle progress={progress} activeIndex={activeRef} />
            </Canvas>
          ) : (
            <div className="day-story-fallback">
              <div className={`fallback-bottle variant-${variantId}`}><span>AURA</span></div>
            </div>
          )}
        </div>

        <div className="day-story-copy-stack" aria-live="polite" aria-atomic="true">
          {MOMENTS.map((item, index) => (
            <div
              key={item.id}
              className={`day-story-copy ${activeIndex === index ? "is-active" : ""}`}
              aria-hidden={activeIndex !== index}
            >
              <p className="day-story-scene-label">{item.label}</p>
              <h2>{item.heading}</h2>
              <p className="day-story-support">{item.copy}</p>
            </div>
          ))}
        </div>
        <div className="day-story-progress" aria-hidden="true">
          {MOMENTS.map((item, index) => <span key={item.id} className={index === activeIndex ? "is-active" : ""} />)}
        </div>
      </div>
    </section>
  );
}

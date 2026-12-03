import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import * as THREE from "three";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BottleMesh } from "./Bottle";
import { VARIANTS, auraStore, nextVariant, scrollToId, useAura, variantById } from "@/lib/aura-store";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type Pointer = { x: number; y: number };

function EditorialBottle({
  body,
  cap,
  pointer,
}: {
  body: string;
  cap: string;
  pointer: React.MutableRefObject<Pointer>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  const { size } = useThree();
  const rotation = useRef({ x: 0, y: 0.15 });

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const damping = reduced ? 1 : 1 - Math.exp(-6 * dt);
    const motion = reduced ? 0 : 1;
    const targetX = pointer.current.y * 0.045 * motion;
    const targetY = 0.15 + pointer.current.x * 0.1 * motion;
    rotation.current.x += (targetX - rotation.current.x) * damping;
    rotation.current.y += (targetY - rotation.current.y) * damping;

    const scale = size.width < 420 ? 0.82 : size.width < 760 ? 0.89 : 0.95;
    group.scale.setScalar(scale);
    group.position.y = Math.sin(state.clock.elapsedTime * 0.75) * 0.035 * motion;
    group.rotation.set(rotation.current.x, rotation.current.y, -0.025 + Math.sin(state.clock.elapsedTime * 0.5) * 0.012 * motion);
  });

  return (
    <>
      <ambientLight intensity={0.72} />
      <directionalLight position={[4.5, 6, 5]} intensity={1.85} castShadow />
      <directionalLight position={[-4, 2.5, -3]} intensity={0.7} color="#FFE6D6" />
      <directionalLight position={[1, -2, 3]} intensity={0.32} color="#DCEBFA" />
      <group ref={groupRef}>
        <group position={[0, -1.86, 0]}>
          <BottleMesh body={body} cap={cap} />
        </group>
      </group>
      <ContactShadows position={[0, -1.87, 0]} scale={2.8} blur={2.2} opacity={0.26} far={1.5} color="#422533" />
    </>
  );
}

function EditorialBottleStage({ webgl, variant }: { webgl: boolean; variant: ReturnType<typeof variantById> }) {
  const pointer = useRef<Pointer>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container) return;
    const bounds = container.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width) * 2 - 1));
    const y = Math.max(-1, Math.min(1, -(((event.clientY - bounds.top) / bounds.height) * 2 - 1)));
    pointer.current = { x, y };
    if (ghostRef.current) ghostRef.current.style.transform = `translate3d(${-x * 7}px, ${y * 5}px, 0)`;
  };

  const handlePointerLeave = () => {
    pointer.current = { x: 0, y: 0 };
    if (ghostRef.current) ghostRef.current.style.transform = "translate3d(0, 0, 0)";
  };

  return (
    <div
      ref={containerRef}
      className="about-product-stage"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="AURA bottle"
    >
      <span ref={ghostRef} className="about-stage-ghost" aria-hidden="true">AURA</span>
      <span className="about-stage-index" aria-hidden="true">AURA / EVERYDAY HYDRATION</span>
      <div className="about-stage-render">
        {webgl ? (
          <Canvas camera={{ position: [0, 0, 5.8], fov: 40 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
            <EditorialBottle body={variant.body} cap={variant.cap} pointer={pointer} />
          </Canvas>
        ) : (
          <div className="about-bottle-fallback" aria-hidden="true">
            <div className={`fallback-bottle variant-${variant.id}`}><span>AURA</span></div>
          </div>
        )}
      </div>
      <span className="about-stage-caption" aria-hidden="true">A considered companion for every day</span>
    </div>
  );
}

export function EverydayAura({ webgl = true }: { webgl?: boolean }) {
  const variant = useAura((state) => variantById(state.variant));
  const [isInView, setIsInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const tint = `color-mix(in oklab, ${variant.body} 72%, var(--plum))`;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setIsInView(true);
    }, { threshold: 0.16 });
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const cycleMood = () => auraStore.set({ variant: nextVariant(auraStore.get().variant) });

  return (
    <section
      ref={sectionRef}
      data-scene="final"
      id="everyday-aura"
      className={`about-aura ${isInView ? "is-in" : ""}`}
    >
      <div className="container-aura about-aura-inner">
        <div className="about-topline about-reveal">
          <span>AURA — Everyday hydration, thoughtfully reimagined</span>
          <span className="about-topline-index">A little more color in every day</span>
        </div>

        <div className="about-layout">
          <div className="about-copy">
            <p className="eyebrow about-eyebrow about-reveal">A daily ritual, reimagined</p>
            <h2 className="about-title">
              <span className="about-title-first about-reveal">make room</span>
              <span className="about-title-connector about-reveal"><i aria-hidden="true" />for your</span>
              <span className="about-title-everyday about-reveal">everyday</span>
              <Button
                variant="aura"
                size="aura"
                type="button"
                onClick={cycleMood}
                className="about-title-wordmark about-reveal"
                style={{ color: tint }}
                aria-label={`AURA — showing ${variant.name}. Click to change the color.`}
                title="Change AURA color"
              >
                AURA
              </Button>
            </h2>

            <div className="about-narrative about-reveal">
              <p>Meet AURA. Everyday hydration, thoughtfully reimagined.</p>
              <p>Thoughtful design. A little more color in every day.</p>
            </div>

            <div className="about-actions about-reveal">
              <Button
                variant="aura"
                size="aura"
                onClick={() => scrollToId("bottle")}
                className="about-discover-button group"
                aria-label="Find your AURA bottle"
              >
                Find your AURA
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Button>

              <div className="about-color-picker" role="group" aria-label="Choose an AURA color">
                <span className="about-color-label">Color / {variant.mood}</span>
                <div className="about-color-options">
                  {VARIANTS.map((option) => (
                    <Button
                      key={option.id}
                      variant="aura"
                      size="aura"
                      type="button"
                      onClick={() => auraStore.set({ variant: option.id })}
                      className={`about-color-option ${variant.id === option.id ? "is-selected" : ""}`}
                      aria-label={`Select ${option.name}`}
                      aria-pressed={variant.id === option.id}
                      title={option.name}
                    >
                      <span className={`about-color-swatch variant-${option.id}`} aria-hidden="true" />
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="about-visual about-reveal">
            <EditorialBottleStage webgl={webgl} variant={variant} />
          </div>
        </div>
      </div>

      <div className="about-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 64" fill="none" preserveAspectRatio="none">
          <path d="M0,28 C340,60 620,6 940,38 C1160,58 1320,24 1440,32 L1440,64 L0,64 Z" fill="color-mix(in oklab, var(--sky) 45%, transparent)" />
          <path d="M0,38 C280,12 560,56 860,26 C1160,-4 1300,44 1440,32 L1440,64 L0,64 Z" fill="var(--sky)" />
        </svg>
      </div>
    </section>
  );
}

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BottleMesh } from "./Bottle";
import { scrollToId, useAura, variantById } from "@/lib/aura-store";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

function FinaleBottle({ body, cap }: { body: string; cap: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  const { size } = useThree();

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const motion = reduced ? 0 : 1;
    const scale = size.width < 430 ? 0.63 : size.width < 640 ? 0.66 : size.width < 1024 ? 0.68 : 0.7;
    const damping = reduced ? 1 : 1 - Math.exp(-5 * Math.min(delta, 0.05));
    const targetX = size.width < 768 ? 0 : 1.35;
    const targetRotationX = state.pointer.y * 0.035 * motion;
    const targetRotationY = 0.12 + state.pointer.x * 0.065 * motion;

    group.position.x += (targetX - group.position.x) * damping;
    group.position.y = Math.sin(state.clock.elapsedTime * 0.72) * 0.03 * motion;
    group.scale.setScalar(scale);
    group.rotation.x += (targetRotationX - group.rotation.x) * damping;
    group.rotation.y += (targetRotationY - group.rotation.y) * damping;
    group.rotation.z = -0.02 + Math.sin(state.clock.elapsedTime * 0.5) * 0.01 * motion;
  });

  return (
    <>
      <ambientLight intensity={0.72} />
      <directionalLight position={[4.5, 6, 5]} intensity={1.85} castShadow />
      <directionalLight position={[-4, 3, -3]} intensity={0.7} color="#FFE6D6" />
      <directionalLight position={[1, -2, 3]} intensity={0.3} color="#DCEBFA" />
      <group ref={groupRef}>
        <group position={[0, -1.86, 0]}>
          <BottleMesh body={body} cap={cap} />
        </group>
        <ContactShadows position={[0, -1.87, 0]} scale={2.7} blur={2.1} opacity={0.28} far={1.5} color="#1A2938" />
      </group>
    </>
  );
}

/** A gentle blue-to-cream wave that hands the product finale into the footer. */
function WaveTransition() {
  return (
    <div className="relative z-10 -mb-[1px] w-full overflow-hidden leading-none">
      <svg
        className="relative block h-[52px] w-full sm:h-[72px] md:h-[96px]"
        viewBox="0 0 1440 96"
        fill="none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M0,32 C260,76 480,10 740,44 C1000,78 1220,20 1440,50 L1440,96 L0,96 Z" fill="color-mix(in oklab, var(--ivory) 40%, transparent)" />
        <path d="M0,48 C320,14 540,78 840,38 C1140,-2 1290,58 1440,36 L1440,96 L0,96 Z" fill="var(--ivory)" />
      </svg>
    </div>
  );
}

export function CtaSection({ webgl }: { webgl: boolean }) {
  const variant = useAura((state) => variantById(state.variant));
  const [isInView, setIsInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setIsInView(!!entry?.isIntersecting), {
      threshold: 0.15,
    });
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      data-scene="cta"
      id="cta"
      className={`aura-product-cta relative min-h-[100svh] overflow-hidden ${isInView ? "is-in" : ""}`}
    >
      <div
        className={`cta-final-stage ${isInView ? "is-in" : ""}`}
        role="img"
        aria-label={`${variant.name} AURA bottle in a softly lit studio`}
      >
        {webgl ? (
          <Canvas dpr={[1, 2]} camera={{ position: [0.1, 0.15, 7.2], fov: 27 }} gl={{ alpha: true, antialias: true }}>
            <FinaleBottle body={variant.body} cap={variant.cap} />
          </Canvas>
        ) : (
          <div className="cta-final-fallback">
            <div className={`fallback-bottle variant-${variant.id}`}><span>AURA</span></div>
          </div>
        )}
      </div>

      <div className="cta-cyclorama" aria-hidden="true" />
      <div className="cta-final-copy">
        <p className="cta-final-kicker">AURA / THE PRODUCT FINALE</p>
        <h2 className="cta-final-title"><span>carry a little</span><strong>calm.</strong></h2>
        <p className="cta-final-support">Make every day a little more AURA.</p>
        <Button
          variant="aura"
          size="aura"
          onClick={() => scrollToId("bottle")}
          className="cta-final-button group"
          aria-label="Explore AURA bottle"
        >
          EXPLORE AURA
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Button>
      </div>
      <div className="cta-finale-wave" aria-hidden="true"><WaveTransition /></div>
    </section>
  );
}

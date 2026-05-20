import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { PREMIUM_EASE_FN } from '../utils/easing';
import ViewportReveal from './ViewportReveal';

const layers = [
  {
    id: 'bottom',
    label: 'Pane inferiore',
    note: 'Burro, piastra, crosta dorata',
    fromY: 430, toY: 146, fromX: -190,
    start: 0.03, end: 0.16,
    rotateFrom: 10, rotateTo: 0,
    z: 30, Component: BottomBun,
  },
  {
    id: 'lettuce',
    label: 'Lattuga Iceberg',
    note: 'Fresca, croccante, ghiacciata',
    fromY: 390, toY: 108, fromX: 170,
    start: 0.14, end: 0.27,
    rotateFrom: -9, rotateTo: 1,
    z: 36, Component: Lettuce,
  },
  {
    id: 'tomato',
    label: 'Pomodoro',
    note: 'Maturazione lenta, acido brillante',
    fromY: -390, toY: 78, fromX: -165,
    start: 0.25, end: 0.38,
    rotateFrom: 12, rotateTo: -1,
    z: 42, Component: Tomato,
  },
  {
    id: 'patty',
    label: 'Hamburger',
    note: 'Smash crust da 280g, dry-aged',
    fromY: 360, toY: 12, fromX: 165,
    start: 0.36, end: 0.50,
    rotateFrom: -10, rotateTo: 0,
    z: 50, Component: Patty,
  },
  {
    id: 'cheese',
    label: 'Formaggio fuso',
    note: 'Cheddar colato a lama calda',
    fromY: -430, toY: -54, fromX: -150,
    start: 0.48, end: 0.62,
    rotateFrom: 13, rotateTo: -1,
    z: 58, Component: Cheese,
  },
  {
    id: 'bacon',
    label: 'Bacon laccato',
    note: 'Tre ore di affumicatura, croccante',
    fromY: -460, toY: -102, fromX: 178,
    start: 0.60, end: 0.74,
    rotateFrom: -14, rotateTo: 2,
    z: 66, Component: Bacon,
  },
  {
    id: 'sauce',
    label: 'Salsa Magma',
    note: 'BBQ + aglio nero + Sriracha',
    fromY: -490, toY: -138, fromX: -150,
    start: 0.72, end: 0.85,
    rotateFrom: 9, rotateTo: -1,
    z: 74, Component: Sauce,
  },
  {
    id: 'top',
    label: 'Pane superiore',
    note: 'Sesamo, vapore, desiderio puro',
    fromY: -560, toY: -296, fromX: 115,
    start: 0.82, end: 0.98,
    rotateFrom: -12, rotateTo: 0,
    z: 82, Component: TopBun,
  },
];

/* ═══════════════ LAYER COMPONENTS ═══════════════ */

function TopBun() {
  return (
    <div className="burger-layer burger-layer--top">
      <span className="sesame sesame--one" />
      <span className="sesame sesame--two" />
      <span className="sesame sesame--three" />
      <span className="sesame sesame--four" />
      <span className="sesame sesame--five" />
    </div>
  );
}

function Sauce() {
  return (
    <div className="burger-layer burger-layer--sauce">
      <span className="sauce-drip sauce-drip--one" />
      <span className="sauce-drip sauce-drip--two" />
      <span className="sauce-drip sauce-drip--three" />
    </div>
  );
}

function Bacon() {
  return (
    <div className="burger-layer burger-layer--bacon">
      <span />
      <span />
    </div>
  );
}

function Cheese() {
  return (
    <div className="burger-layer burger-layer--cheese">
      <span className="cheese-drip cheese-drip--one" />
      <span className="cheese-drip cheese-drip--two" />
    </div>
  );
}

function Patty() {
  return <div className="burger-layer burger-layer--patty" />;
}

function BottomBun() {
  return <div className="burger-layer burger-layer--bottom" />;
}

function Lettuce() {
  return (
    <div className="burger-layer burger-layer--lettuce">
      <div className="lettuce-ruffles" />
    </div>
  );
}

function Tomato() {
  return (
    <div className="burger-layer burger-layer--tomato">
      <div className="tomato-slice" />
      <div className="tomato-slice" />
      <div className="tomato-slice" />
    </div>
  );
}

/* ═══════════════ ANIMATED LAYER ═══════════════ */

function AnimatedLayer({ layer, progress }) {
  const fadeStart = Math.max(0, layer.start - 0.045);
  const y = useTransform(progress, [layer.start, layer.end], [layer.fromY, layer.toY], { ease: PREMIUM_EASE_FN });
  const x = useTransform(progress, [layer.start, layer.end], [layer.fromX, 0], { ease: PREMIUM_EASE_FN });
  const rotate = useTransform(progress, [layer.start, layer.end], [layer.rotateFrom, layer.rotateTo], { ease: PREMIUM_EASE_FN });
  const opacity = useTransform(progress, [fadeStart, layer.start, layer.end, 1], [0, 1, 1, 1]);
  const scale = useTransform(progress, [layer.start, layer.end], [0.84, 1], { ease: PREMIUM_EASE_FN });

  const Component = layer.Component;
  return (
    <motion.div
      className="absolute left-0 right-0 top-1/2 flex justify-center will-change-transform"
      style={{ y, x, rotate, opacity, scale, zIndex: layer.z }}
      aria-hidden="true"
    >
      <Component />
    </motion.div>
  );
}

/* ═══════════════ MAIN SECTION ═══════════════ */

function BurgerAssembly() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const stageGlow = useTransform(scrollYProgress, [0.5, 1], [0.15, 1], { ease: PREMIUM_EASE_FN });
  const titleOpacity = useTransform(scrollYProgress, [0, 0.18, 0.70, 0.88], [1, 1, 0.4, 0.12], { ease: PREMIUM_EASE_FN });
  const titleY = useTransform(scrollYProgress, [0, 0.70], [0, -50], { ease: PREMIUM_EASE_FN });
  const progressScale = useTransform(scrollYProgress, [0.03, 0.94], [0.02, 1], { ease: PREMIUM_EASE_FN });
  const plateOpacity = useTransform(scrollYProgress, [0.65, 0.92], [0.2, 1], { ease: PREMIUM_EASE_FN });
  const plateScale = useTransform(scrollYProgress, [0.68, 0.96], [0.78, 1], { ease: PREMIUM_EASE_FN });

  return (
    <section id="anatomia" ref={containerRef} className="relative h-[520vh] bg-[#060403]">
      <div className="sticky top-0 h-screen min-h-[700px] overflow-hidden">
        {/* Grid + noise */}
        <div className="assembly-grid pointer-events-none absolute inset-0 opacity-55" />
        <div className="carbon-noise pointer-events-none absolute inset-0 opacity-28" />

        {/* Stage underglow */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-[-15%] mx-auto h-[60vh] max-w-4xl bg-[radial-gradient(ellipse_at_center,rgba(255,70,0,0.52),rgba(255,140,0,0.12)_38%,transparent_72%)] blur-3xl"
          style={{ opacity: stageGlow }}
        />

        {/* Title */}
        <motion.div
          className="pointer-events-none absolute left-4 top-7 z-20 max-w-[min(720px,92vw)] sm:left-6 lg:left-10"
          style={{ opacity: titleOpacity, y: titleY }}
        >
          <p className="mb-4 text-xs font-black uppercase tracking-[0.44em] text-acid">L'Anatomia del Mostro</p>
          <h2 className="font-display text-[3rem] uppercase leading-[0.83] text-bone sm:text-[5.2rem] lg:text-[7rem]">
            Lo montiamo<br />al centro.
          </h2>
        </motion.div>

        {/* Layer stage */}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center pt-10">
          <div className="relative h-[560px] w-full max-w-4xl scale-[0.68] sm:scale-[0.82] md:scale-[0.94] lg:scale-100">
            {/* Plate glow shadow */}
            <motion.div
              className="absolute left-1/2 top-1/2 h-20 w-[min(76vw,560px)] -translate-x-1/2 translate-y-[195px] rounded-[999px] bg-[radial-gradient(ellipse_at_center,rgba(255,130,0,0.55),rgba(60,18,5,0.8)_46%,transparent_74%)] blur-sm"
              style={{ opacity: plateOpacity, scale: plateScale }}
            />
            {layers.map((layer) => (
              <AnimatedLayer key={layer.id} layer={layer} progress={scrollYProgress} />
            ))}
          </div>
        </div>

        {/* Progress bar + layer labels */}
        <div className="absolute bottom-5 left-1/2 z-30 w-[min(96vw,1140px)] -translate-x-1/2 border border-bone/10 bg-void/80 px-4 py-3 shadow-card backdrop-blur-xl sm:px-6">
          <motion.div className="mb-3 h-[3px] origin-left bg-gradient-to-r from-ember via-magma to-acid" style={{ scaleX: progressScale }} />
          <div className="grid grid-cols-2 gap-3 text-[0.58rem] font-black uppercase tracking-[0.16em] text-smoke sm:grid-cols-4 lg:grid-cols-8">
            {layers.map((layer) => (
              <ViewportReveal key={layer.id} delay={0.02} y={18}>
                <span className="block border-l border-ember/40 pl-3 text-bone">
                  {layer.label}
                  <small className="mt-0.5 block text-[0.5rem] font-bold tracking-[0.1em] text-smoke">{layer.note}</small>
                </span>
              </ViewportReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default BurgerAssembly;

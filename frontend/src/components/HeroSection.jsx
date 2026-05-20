import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import burgerImg from '../assets/BurgerHeroCutout.png';
import { PREMIUM_EASE, PREMIUM_EASE_FN } from '../utils/easing';

const SIGNATURE_NAME = 'LA BELVA DI MEZZANOTTE';

function SplitHeadline({ text }) {
  const words = text.split(' ');

  return (
    <motion.h1
      aria-label={text}
      className="max-w-[9.2ch] font-display text-[3.05rem] uppercase leading-[0.8] text-bone sm:text-[4.9rem] md:text-[6.1rem] lg:text-[7.8rem] xl:text-[8.6rem] 2xl:text-[9.2rem]"
      initial="hidden"
      animate="show"
      transition={{ staggerChildren: 0.075 }}
    >
      {words.map((word, index) => (
        <span key={`${word}-${index}`} aria-hidden="true" className="mr-[0.14em] inline-block overflow-hidden align-top">
          <motion.span
            className="inline-block will-change-transform"
            variants={{
              hidden: { y: '115%', rotate: 4, opacity: 0 },
              show: { y: '0%', rotate: 0, opacity: 1 },
            }}
            transition={{ duration: 1.05, delay: index * 0.04, ease: PREMIUM_EASE }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </motion.h1>
  );
}

function HeroSection({ user }) {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });

  const burgerY = useTransform(scrollYProgress, [0, 1], [0, 130], { ease: PREMIUM_EASE_FN });
  const burgerScale = useTransform(scrollYProgress, [0, 1], [1, 1.14], { ease: PREMIUM_EASE_FN });
  const burgerRotate = useTransform(scrollYProgress, [0, 1], [-3, 5], { ease: PREMIUM_EASE_FN });
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60], { ease: PREMIUM_EASE_FN });
  const glowY = useTransform(scrollYProgress, [0, 1], [0, 90], { ease: PREMIUM_EASE_FN });

  return (
    <section ref={heroRef} className="relative min-h-[96svh] overflow-hidden bg-void">
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ y: glowY }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_46%_55%_at_18%_18%,rgba(255,61,0,0.32),transparent_68%),radial-gradient(ellipse_38%_44%_at_76%_72%,rgba(255,122,0,0.18),transparent_66%),radial-gradient(circle_at_92%_82%,rgba(215,255,55,0.08),transparent_28%)]" />
      </motion.div>
      <div className="carbon-noise pointer-events-none absolute inset-0 opacity-65" />
      <div className="hero-heat pointer-events-none absolute inset-0" />

      <header className="relative z-30 mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-10">
        <a href="/" className="font-display text-2xl uppercase tracking-[0.04em] text-bone">
          Book<span className="text-ember">&</span>Order
        </a>
        <nav className="hidden items-center gap-7 text-xs font-black uppercase tracking-[0.28em] text-smoke md:flex">
          <a className="transition-colors duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] hover:text-bone" href="#anatomia">Anatomia</a>
          <a className="transition-colors duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] hover:text-bone" href="#menu">Menu</a>
        </nav>
        {user ? (
          <a
            href={user.role === 'cameriere' ? '/waiter' : '/order'}
            className="hidden min-h-11 items-center justify-center border border-bone/20 bg-bone px-5 text-xs font-black uppercase tracking-[0.22em] text-void transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] hover:-translate-y-0.5 hover:border-ember hover:bg-ember hover:text-white hover:shadow-inferno md:inline-flex"
          >
            {user.role === 'cameriere' ? 'Sala' : 'Ordina'}
          </a>
        ) : (
          <a
            href="/login"
            className="hidden min-h-11 items-center justify-center border border-bone/20 bg-bone px-5 text-xs font-black uppercase tracking-[0.22em] text-void transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] hover:-translate-y-0.5 hover:border-ember hover:bg-ember hover:text-white hover:shadow-inferno md:inline-flex"
          >
            Login
          </a>
        )}
      </header>

      <div className="relative z-10 mx-auto grid min-h-[78svh] max-w-7xl items-center gap-6 px-4 pb-10 pt-2 sm:px-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(460px,0.92fr)] lg:gap-3 lg:px-10 xl:grid-cols-[minmax(0,0.78fr)_minmax(540px,0.94fr)]">
        <motion.div className="relative z-20 pb-4 lg:pb-16" style={{ y: textY }}>
          <motion.p
            className="mb-4 text-xs font-black uppercase tracking-[0.46em] text-acid"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: PREMIUM_EASE }}
          >
            Paninoteca gourmet ad alta combustione
          </motion.p>

          <motion.div
            className="mb-5 inline-flex border border-ember/30 bg-ember/10 px-4 py-3 text-[0.72rem] font-black uppercase tracking-[0.36em] text-ember shadow-[0_18px_60px_rgba(255,61,0,0.16)] backdrop-blur-md"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.82, delay: 0.24, ease: PREMIUM_EASE }}
          >
            {SIGNATURE_NAME}
          </motion.div>

          <SplitHeadline text="IL PANINO CHE TI SOGNI LA NOTTE" />

          <motion.p
            className="mt-6 max-w-xl text-sm font-semibold uppercase leading-7 tracking-[0.2em] text-smoke sm:text-base"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.6, ease: PREMIUM_EASE }}
          >
            Doppio smash dry aged, cheddar colato, bacon laccato, salsa nera e cipolla fondente.
          </motion.p>

          <motion.div
            className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center lg:max-w-[620px]"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.85, ease: PREMIUM_EASE }}
          >
            <a
              href="#menu"
              className="inline-flex min-h-14 items-center justify-center bg-ember px-8 text-sm font-black uppercase tracking-[0.24em] text-white shadow-inferno transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] hover:-translate-y-1 hover:bg-acid hover:text-void hover:shadow-acid"
            >
              Voglio morderlo
            </a>
            <div className="max-w-full overflow-hidden border border-bone/10 bg-black/20 px-4 py-3 backdrop-blur-md sm:max-w-[360px] lg:max-w-[320px] xl:max-w-[380px]">
              <div className="ticker-track flex whitespace-nowrap text-[0.68rem] font-black uppercase tracking-[0.24em] text-bone/80">
                {[
                  `${SIGNATURE_NAME} * `,
                  'double smash * ',
                  'cheddar drip * ',
                  'bacon glassato * ',
                  'cult burger * ',
                  `${SIGNATURE_NAME} * `,
                  'double smash * ',
                  'cheddar drip * ',
                  'bacon glassato * ',
                ].map((item, index) => (
                  <span key={index} className={index % 2 === 0 ? 'text-acid' : 'text-smoke'}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            className="mt-10 hidden max-w-[620px] grid-cols-3 gap-px border border-bone/10 sm:grid"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.1, ease: PREMIUM_EASE }}
          >
            {[
              ['La Belva', 'Nome signature'],
              ['280g', 'Smash patty'],
              ['48h', 'Dry aged'],
            ].map(([value, label]) => (
              <div key={value} className="bg-void/50 px-5 py-4 backdrop-blur-sm">
                <p className="font-display text-3xl text-ember">{value}</p>
                <p className="mt-1 text-[0.62rem] font-black uppercase tracking-[0.22em] text-smoke">{label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>

        <div className="relative z-10 flex min-h-[410px] items-center justify-center sm:min-h-[540px] lg:min-h-[690px]">
          <motion.div
            className="pointer-events-none absolute inset-x-[6%] top-[5%] h-[78%] rounded-[46%] bg-[radial-gradient(ellipse_at_center,rgba(255,86,0,0.18),rgba(255,86,0,0.04)_45%,transparent_74%)] blur-3xl"
            animate={{ scale: [0.96, 1.08, 0.98], opacity: [0.38, 0.66, 0.4] }}
            transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="pointer-events-none absolute bottom-[8%] left-1/2 h-36 w-[72%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(255,90,0,0.7),transparent_70%)] blur-3xl"
            animate={{ scaleX: [0.92, 1.08, 0.92] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          />

          <motion.div
            className="relative z-10 h-[420px] w-[112%] max-w-[720px] sm:h-[560px] lg:h-[650px] xl:h-[700px]"
            initial={{ opacity: 1, y: 0, scale: 1, rotate: -3 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: -3 }}
            transition={{ duration: 1.35, delay: 0.3, ease: PREMIUM_EASE }}
            style={{ y: burgerY, scale: burgerScale, rotate: burgerRotate }}
          >
            <motion.div
              className="absolute inset-0"
              animate={{ y: [-10, 12, -10], rotate: [-1, 1, -1] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <img
                src={burgerImg}
                alt="La Belva di Mezzanotte, panino gourmet Book&Order"
                className="h-full w-full object-contain"
                style={{
                  filter:
                    'contrast(1.16) saturate(1.38) brightness(0.96) drop-shadow(0 0 64px rgba(255,80,0,0.36)) drop-shadow(0 54px 84px rgba(0,0,0,0.86))',
                }}
              />
            </motion.div>

            <motion.div
              className="absolute right-[4%] top-[13%] hidden border border-acid/35 bg-void/78 px-4 py-3 text-[0.68rem] font-black uppercase tracking-[0.28em] text-acid shadow-acid backdrop-blur-md lg:block"
              animate={{ y: [-6, 6, -6], rotate: [-1.2, 1.2, -1.2] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              Signature drop
            </motion.div>

            <motion.div
              className="absolute bottom-[10%] right-[5%] max-w-[210px] border border-ember/40 bg-void/84 p-4 text-xs font-black uppercase leading-5 tracking-[0.2em] text-bone shadow-inferno backdrop-blur-md"
              initial={{ opacity: 0, x: 38 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, delay: 1.15, ease: PREMIUM_EASE }}
            >
              La Belva di Mezzanotte. 280 grammi di desiderio.
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div className="relative z-20 border-y border-bone/10 bg-void/80 py-3 backdrop-blur-md">
        <div className="ticker-track flex whitespace-nowrap text-xs font-black uppercase tracking-[0.32em] text-bone/70">
          {[
            SIGNATURE_NAME,
            'Fuoco vivo',
            'Cheddar drip',
            'Bacon glassato',
            'Smash crust',
            'Pane al burro',
            SIGNATURE_NAME,
            'Fuoco vivo',
            'Cheddar drip',
            'Bacon glassato',
          ].map((item, index) => (
            <span key={`${item}-${index}`} className={`px-6 ${index % 3 === 1 ? 'text-ember' : index % 4 === 3 ? 'text-acid' : ''}`}>
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HeroSection;

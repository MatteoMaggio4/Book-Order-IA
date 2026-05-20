import { useRef } from 'react';
import { animate, motion, useInView, useMotionValue, useTransform } from 'framer-motion';
import fallbackBurger from '../assets/Burger.png';

const PREMIUM_EASE = [0.76, 0, 0.24, 1];

function MenuCard({ item, index = 0, actionLabel = 'Ordina', onAction, disabled = false }) {
  const cardRef = useRef(null);
  const inView = useInView(cardRef, { once: true, amount: 0.35, margin: '0px 0px -80px 0px' });
  const magneticX = useMotionValue(0);
  const magneticY = useMotionValue(0);
  const rotateX = useTransform(magneticY, [-22, 22], [4, -4]);
  const rotateY = useTransform(magneticX, [-22, 22], [-5, 5]);

  const moveMagnet = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const relativeX = event.clientX - rect.left - rect.width / 2;
    const relativeY = event.clientY - rect.top - rect.height / 2;

    animate(magneticX, relativeX * 0.11, { duration: 0.42, ease: PREMIUM_EASE });
    animate(magneticY, relativeY * 0.11, { duration: 0.42, ease: PREMIUM_EASE });
  };

  const releaseMagnet = () => {
    animate(magneticX, 0, { duration: 0.76, ease: PREMIUM_EASE });
    animate(magneticY, 0, { duration: 0.76, ease: PREMIUM_EASE });
  };

  return (
    <motion.article
      ref={cardRef}
      className="group relative min-h-[560px] w-full max-w-full overflow-hidden border border-bone/10 bg-[#120c08] shadow-card outline-none sm:min-h-[520px]"
      initial={{ opacity: 0, y: 82, filter: 'blur(18px)' }}
      animate={inView ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y: 82, filter: 'blur(18px)' }}
      transition={{
        duration: 0.95,
        delay: Math.min(index * 0.08, 0.36),
        ease: PREMIUM_EASE,
      }}
      style={{ x: magneticX, y: magneticY, rotateX, rotateY, transformPerspective: 900 }}
      onMouseMove={moveMagnet}
      onMouseLeave={releaseMagnet}
      whileHover={{
        scale: 1.015,
        boxShadow: '0 34px 110px rgba(255, 61, 0, 0.30)',
        borderColor: 'rgba(255, 122, 0, 0.72)',
        transition: { duration: 0.72, ease: PREMIUM_EASE },
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,3,2,0)_0%,rgba(5,3,2,0.22)_46%,rgba(5,3,2,0.92)_100%)]" />
      <motion.div
        className="pointer-events-none absolute inset-x-[-8%] top-[-4%] h-[56%] will-change-transform sm:inset-x-[-12%] sm:top-[-6%] sm:h-[62%]"
        whileHover={{ scale: 1.12, y: -22, rotate: -2 }}
        transition={{ duration: 0.85, ease: PREMIUM_EASE }}
      >
        <img
          src={item.image || fallbackBurger}
          alt={item.name || 'Panino gourmet'}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={(event) => {
            if (!event.currentTarget.src.includes('Burger')) {
              event.currentTarget.src = fallbackBurger;
            }
          }}
        />
      </motion.div>

      <div className="pointer-events-none absolute left-4 top-4 z-10 max-w-[calc(100%-32px)] border border-acid/40 bg-void/70 px-3 py-2 text-[0.62rem] font-black uppercase tracking-[0.2em] text-acid backdrop-blur-md sm:tracking-[0.24em]">
        {item.tag}
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 max-w-full p-5 sm:p-6">
        <div className="mb-4 grid gap-2 sm:flex sm:items-end sm:justify-between sm:gap-4">
          <h3 className="min-w-0 max-w-full break-words font-display text-[2.15rem] uppercase leading-[0.9] text-bone sm:text-[3.2rem]">{item.name}</h3>
          <span className="shrink-0 text-base font-black text-ember sm:text-lg">{item.price}</span>
        </div>
        <p className="mb-5 max-w-full overflow-hidden text-sm font-semibold leading-6 text-smoke [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:3] sm:[-webkit-line-clamp:2]">{item.description}</p>
        <div className="grid gap-3 sm:flex sm:items-center sm:justify-between sm:gap-4">
          <span className="min-w-0 break-words text-[0.65rem] font-black uppercase tracking-[0.18em] text-bone/70 sm:text-[0.68rem] sm:tracking-[0.24em]">{item.heat}</span>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onAction?.();
            }}
            disabled={disabled}
            className="menu-order relative z-30 min-h-12 w-full cursor-pointer bg-bone px-5 text-xs font-black uppercase tracking-[0.24em] text-void group-hover:bg-ember group-hover:text-white group-hover:shadow-inferno disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export default MenuCard;

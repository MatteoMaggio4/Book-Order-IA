import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { PREMIUM_EASE } from '../utils/easing';

function ViewportReveal({ children, className = '', delay = 0, y = 42 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.24, margin: '0px 0px -80px 0px' });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y, filter: 'blur(14px)' }}
      animate={inView ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y, filter: 'blur(14px)' }}
      transition={{ duration: 0.9, delay, ease: PREMIUM_EASE }}
    >
      {children}
    </motion.div>
  );
}

export default ViewportReveal;

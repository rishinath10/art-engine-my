import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

/**
 * Links change the page behind the curtain, where this cannot be seen. It is
 * for the browser's own back and forward buttons, which skip the curtain. The
 * old page leaves at once: fading it out would show it again.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="min-h-dvh"
    >
      {children}
    </motion.div>
  );
}

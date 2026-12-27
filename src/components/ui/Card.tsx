import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';

interface CardProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  className?: string;
  glass?: boolean;
  hoverEffect?: boolean;
}

export function Card({ children, className, glass = true, hoverEffect = true, ...props }: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1.0] }}
      whileHover={hoverEffect ? { y: -4, transition: { duration: 0.2 } } : undefined}
      className={cn(
        "rounded-2xl p-6 transition-all duration-300",
        glass ? "glass-panel bg-[#111827]/80 hover:border-primary/40 hover:shadow-[0_10px_30px_-10px_rgba(124,58,237,0.25)]" : "bg-[#111827] border border-white/10 shadow-xl",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}


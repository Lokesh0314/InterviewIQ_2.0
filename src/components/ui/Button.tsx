import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';

interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'cyan';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  className?: string;
  glow?: boolean;
}

export function Button({ 
  variant = 'primary', 
  size = 'md', 
  children, 
  className,
  glow = false,
  ...props 
}: ButtonProps) {
  const baseStyles = "relative inline-flex items-center justify-center whitespace-nowrap rounded-xl font-bold tracking-wide transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:ring-offset-2 focus:ring-offset-[#080B14] disabled:opacity-50 disabled:pointer-events-none cursor-pointer overflow-hidden shadow-md";
  
  const variants = {
    primary: "bg-[#7C3AED] text-white hover:bg-[#6D28D9] shadow-lg shadow-[#7C3AED]/35 border border-[#8B5CF6]/40",
    secondary: "bg-[#06B6D4] text-[#080B14] font-extrabold hover:bg-[#0891B2] hover:text-white shadow-lg shadow-[#06B6D4]/30 border border-[#22D3EE]/50",
    cyan: "bg-[#06B6D4]/20 text-[#06B6D4] hover:bg-[#06B6D4]/30 border border-[#06B6D4]/50 font-extrabold shadow-sm",
    outline: "border border-white/20 bg-white/[0.05] text-[#F8FAFC] hover:bg-white/10 hover:border-white/40",
    ghost: "bg-transparent text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/10",
    danger: "bg-danger/20 text-rose-300 hover:bg-danger/30 border border-danger/40 font-extrabold"
  };

  const sizes = {
    sm: "h-10 px-4 py-2 text-xs font-bold",
    md: "h-12 px-6 py-3 text-sm font-bold",
    lg: "h-14 px-8 py-3.5 text-base font-extrabold tracking-wide"
  };

  return (
    <motion.button
      whileHover={{ scale: 1.03, y: -1 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      className={cn(
        baseStyles, 
        variants[variant], 
        sizes[size], 
        glow && "glow-primary",
        className
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}


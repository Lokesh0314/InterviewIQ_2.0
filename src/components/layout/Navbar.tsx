import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Bot, Menu, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const user = useStore((state) => state.user);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isDashboard = location.pathname.startsWith('/dashboard');
  const isLogin = location.pathname === '/login';

  if (isDashboard || isLogin) return null;

  return (
    <motion.nav 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={cn(
        "fixed top-0 w-full z-50 transition-all duration-300",
        scrolled ? "bg-[#080B14]/85 backdrop-blur-xl border-b border-[#7C3AED]/20 py-3.5 shadow-2xl" : "bg-transparent py-6"
      )}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#7C3AED] to-[#06B6D4] flex items-center justify-center text-white shadow-lg shadow-[#7C3AED]/30 group-hover:shadow-[#06B6D4]/50 group-hover:scale-105 transition-all duration-300">
            <Bot size={22} className="animate-pulse" />
          </div>
          <span className="text-xl font-display font-bold tracking-tight text-[#F8FAFC]">
            Interview<span className="text-gradient">IQ</span>
          </span>
        </Link>

        {isDashboard ? (
          <div className="flex items-center gap-4">
            <Link to="/dashboard/profile" className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-white/5 transition-all">
              {user?.photoURL ? (
                <img src={user.photoURL} alt={user.name} className="w-7 h-7 rounded-lg bg-[#111827] shrink-0 border border-white/10" />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-[#7C3AED] flex items-center justify-center text-white shrink-0 font-bold text-xs">
                  {user?.name?.charAt(0) || 'P'}
                </div>
              )}
              <span className="hidden sm:inline-block text-sm font-semibold text-[#F8FAFC]">{user?.name || 'Profile'}</span>
            </Link>
            <Button onClick={() => navigate('/dashboard/setup')} size="sm">New Interview</Button>
          </div>
        ) : (
          <>
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#94A3B8]">
              <a href="#features" className="hover:text-[#F8FAFC] hover:scale-105 transition-all">Features</a>
              <a href="#how-it-works" className="hover:text-[#F8FAFC] hover:scale-105 transition-all">How it Works</a>
              <a href="#pricing" className="hover:text-[#F8FAFC] hover:scale-105 transition-all">Pricing</a>
            </div>
            <div className="hidden md:flex items-center gap-4">
              {user ? (
                <Button onClick={() => navigate('/dashboard')} size="sm" glow>
                  Go to Dashboard <Sparkles size={14} className="ml-1.5 text-[#06B6D4]" />
                </Button>
              ) : (
                <>
                  <Button onClick={() => navigate('/login')} variant="ghost" size="sm">Log in</Button>
                  <Button onClick={() => navigate('/login')} size="sm">Get Started</Button>
                </>
              )}
            </div>
            <button className="md:hidden text-[#F8FAFC]">
              <Menu size={24} />
            </button>
          </>
        )}
      </div>
    </motion.nav>
  );
}


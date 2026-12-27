import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Video, 
  History, 
  BarChart2, 
  Brain, 
  FileText, 
  Briefcase, 
  LogOut,
  Settings,
  Bot
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const logout = useStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const links = [
    { name: 'Overview', path: '/dashboard', icon: <LayoutDashboard size={18} /> },
    { name: 'Mock Interviews', path: '/dashboard/setup', icon: <Video size={18} /> },
    { name: 'History & Reports', path: '/dashboard/history', icon: <History size={18} /> },
    { name: 'Analytics', path: '/dashboard/analytics', icon: <BarChart2 size={18} /> },
    { name: 'AI Coach', path: '/dashboard/coach', icon: <Brain size={18} /> },
    { name: 'Resume Analyzer', path: '/dashboard/resume', icon: <FileText size={18} /> },
    { name: 'Internships', path: '/dashboard/internships', icon: <Briefcase size={18} /> },
  ];

  return (
    <aside className="w-64 fixed left-0 top-0 h-screen border-r border-[#7C3AED]/15 bg-[#080B14]/90 backdrop-blur-2xl z-40 pt-6 pb-6 flex flex-col justify-between shadow-2xl">
      <div>
        {/* Sidebar Logo */}
        <div className="px-6 pb-5 flex items-center gap-3 border-b border-white/[0.06] mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#7C3AED] to-[#06B6D4] flex items-center justify-center text-white shadow-md shadow-[#7C3AED]/25">
            <Bot size={20} />
          </div>
          <span className="text-lg font-display font-bold tracking-tight text-[#F8FAFC]">
            Interview<span className="text-gradient">IQ</span>
          </span>
        </div>

        <div className="px-4 space-y-1.5">
          {links.map((link) => {
            const isActive = link.path === '/dashboard' 
              ? location.pathname === '/dashboard'
              : location.pathname.startsWith(link.path);

            return (
              <Link
                key={link.name}
                to={link.path}
                className="relative block group"
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-[#7C3AED]/15 border border-[#7C3AED]/35 rounded-xl shadow-lg shadow-[#7C3AED]/10"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <div className={cn(
                  "relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 font-semibold text-sm z-10",
                  isActive 
                    ? "text-[#F8FAFC]" 
                    : "text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.04]"
                )}>
                  <span className={cn(
                    "transition-colors duration-200",
                    isActive ? "text-[#06B6D4]" : "text-[#94A3B8] group-hover:text-[#F8FAFC]"
                  )}>
                    {link.icon}
                  </span>
                  {link.name}
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#06B6D4] shadow-[0_0_8px_#06B6D4]" />
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="px-4 mt-auto space-y-4">
        {/* User profile card in sidebar */}
        {user && (
          <motion.div 
            whileHover={{ scale: 1.02 }}
            onClick={() => navigate('/dashboard/profile')}
            className="flex items-center gap-3 p-2.5 rounded-xl bg-[#111827] border border-white/10 hover:border-[#06B6D4]/40 transition-all cursor-pointer group shadow-lg"
          >
            {user.photoURL ? (
              <img src={user.photoURL} alt={user.name} className="w-9 h-9 rounded-lg bg-[#080B14] shrink-0 border border-white/10" />
            ) : (
              <div className="w-9 h-9 rounded-lg bg-[#7C3AED] flex items-center justify-center text-white shrink-0 font-bold text-sm shadow-md">
                {user.name.charAt(0)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#F8FAFC] truncate group-hover:text-[#06B6D4] transition-colors">{user.name}</p>
              <p className="text-[10px] text-[#94A3B8] truncate">{user.email}</p>
            </div>
          </motion.div>
        )}

        <div className="space-y-1">
          <Link 
            to="/dashboard/settings" 
            className={cn(
              "flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all",
              location.pathname === '/dashboard/settings'
                ? "text-[#F8FAFC] bg-[#7C3AED]/15 border border-[#7C3AED]/30"
                : "text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/5"
            )}
          >
            <Settings size={18} className={location.pathname === '/dashboard/settings' ? "text-[#06B6D4]" : ""} /> Settings
          </Link>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-danger hover:bg-danger/10 transition-all font-semibold text-sm cursor-pointer"
          >
            <LogOut size={18} /> Log out
          </button>
        </div>
      </div>
    </aside>
  );
}


import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';

export default function DashboardLayout() {
  const user = useStore((state) => state.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#080B14] text-[#F8FAFC] font-sans selection:bg-[#7C3AED]/30 selection:text-white relative overflow-x-hidden">
      {/* Background ambient lighting with Violet & Cyan */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[10%] w-[500px] h-[500px] bg-[#7C3AED]/12 rounded-full blur-[140px] animate-pulse-glow" />
        <div className="absolute bottom-[-10%] right-[10%] w-[500px] h-[500px] bg-[#06B6D4]/10 rounded-full blur-[140px]" />
      </div>

      <div className="relative z-10 flex">
        <Sidebar />
        
        <div className="flex-1 pl-64 min-h-screen flex flex-col">
          <main className="flex-1 pt-8 p-8 md:p-10">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}


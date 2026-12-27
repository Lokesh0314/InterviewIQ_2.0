import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { motion } from 'framer-motion';
import { Play, AlertTriangle, Target, Clock, Video, Brain, TrendingUp, Sparkles, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const history = useStore((state) => state.history);

  const totalInterviews = history.length;
  
  // Safe defensive calculations (NEVER NaN)
  const validScores = history.map(h => Number(h.overallScore ?? h.score)).filter(s => !isNaN(s) && s > 0);
  const avgScoreNum = validScores.length > 0 
    ? (validScores.reduce((sum, s) => sum + s, 0) / validScores.length)
    : null;
  const avgScore = avgScoreNum !== null ? `${avgScoreNum.toFixed(1)}/100` : 'No interviews yet';

  // Real duration from seconds
  const totalSeconds = history.reduce((sum, h) => sum + (Number(h.durationSeconds) || 300), 0);
  const totalHours = Math.floor(totalSeconds / 3600);
  const totalMins = Math.floor((totalSeconds % 3600) / 60);
  const practiceTime = totalInterviews > 0
    ? (totalHours > 0 ? `${totalHours}h ${totalMins}m` : `${totalMins}m`)
    : '0m';

  const weakestArea = totalInterviews > 0 ? 'System Design Trade-offs' : 'No interviews yet';

  return (
    <div className="max-w-6xl mx-auto space-y-8 text-[#F8FAFC]">
      
      {/* Welcome Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-[#111827] via-[#111827]/90 to-[#7C3AED]/20 p-8 rounded-3xl border border-[#7C3AED]/25 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#06B6D4]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-1 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#06B6D4]/15 border border-[#06B6D4]/30 text-[#06B6D4] text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles size={14} className="animate-spin-slow" /> Interview Readiness Portal
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-extrabold text-[#F8FAFC]">
            Welcome back, <span className="text-gradient">{user?.name?.split(' ')[0] || 'Candidate'}</span>.
          </h1>
          <p className="text-[#94A3B8] text-sm max-w-xl">
            {totalInterviews > 0 
              ? 'Keep up your practice momentum! Practice makes offers guaranteed.' 
              : 'Launch your first AI mock session to generate instant technical scorecards & STAR metrics.'}
          </p>
        </div>

        <Button onClick={() => navigate('/dashboard/setup')} size="lg" glow className="gap-2.5 z-10 text-sm font-bold shadow-xl shadow-[#7C3AED]/30">
          <Play size={18} fill="currentColor" /> Start New Interview
        </Button>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: 'Avg STAR Score', value: avgScore, icon: <Target className="text-[#06B6D4]" size={24}/>, trend: totalInterviews > 0 ? '+4.2% this week' : 'No sessions yet', accent: 'border-[#06B6D4]/30' },
          { label: 'Interviews Completed', value: totalInterviews.toString(), icon: <Video className="text-[#7C3AED]" size={24}/>, trend: totalInterviews > 0 ? 'Consistent practice' : 'Ready to start', accent: 'border-[#7C3AED]/30' },
          { label: 'Weakest Focus Area', value: weakestArea, icon: <AlertTriangle className="text-[#F59E0B]" size={24}/>, trend: totalInterviews > 0 ? 'Needs attention' : 'Pending analysis', accent: 'border-[#F59E0B]/30' },
          { label: 'Practice Duration', value: practiceTime, icon: <Clock className="text-[#10B981]" size={24}/>, trend: totalInterviews > 0 ? 'Growing steadily' : 'Boost readiness', accent: 'border-[#10B981]/30' }
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card className={`p-6 bg-[#111827] border ${stat.accent} hover:border-[#06B6D4]/50 transition-all shadow-xl`}>
              <div className="flex justify-between items-start mb-3">
                <div className="p-3 bg-[#080B14] rounded-2xl border border-white/5">{stat.icon}</div>
                <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-white/5 text-[#94A3B8]">Metric</span>
              </div>
              <p className="text-xs text-[#94A3B8] font-semibold mb-1">{stat.label}</p>
              <h3 className="text-3xl font-extrabold font-display text-[#F8FAFC]">{stat.value}</h3>
              <p className="text-xs text-[#94A3B8] mt-2 flex items-center gap-1 font-medium">
                <TrendingUp size={14} className="text-[#06B6D4]" /> {stat.trend}
              </p>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Recent Progress */}
        <Card className="col-span-2 bg-[#111827] border border-white/10 hover:border-[#7C3AED]/30 transition-all">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold font-display text-[#F8FAFC]">Performance Breakdown</h3>
              <p className="text-xs text-[#94A3B8] mt-0.5">Real-time skill evaluation across historical screens</p>
            </div>
            <Button onClick={() => navigate('/dashboard/analytics')} variant="outline" size="sm" className="text-xs">
              View Detailed Analytics <ArrowRight size={14} className="ml-1" />
            </Button>
          </div>
          
          <div className="h-64 flex flex-col items-center justify-center border border-white/10 rounded-2xl bg-[#080B14]/80 p-6 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#7C3AED]/10 to-transparent pointer-events-none" />
            <div className="w-12 h-12 rounded-2xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 flex items-center justify-center mb-3 text-[#06B6D4]">
              <Target size={24} />
            </div>
            <p className="text-[#F8FAFC] text-sm font-bold">Comprehensive Radar Tracking Active</p>
            <p className="text-xs text-[#94A3B8] max-w-sm mt-1 leading-relaxed">
              STAR format compliance, Technical accuracy, Communication fluency, and Confidence index are monitored live during each voice session.
            </p>
            <Button onClick={() => navigate('/dashboard/analytics')} size="sm" className="mt-4 text-xs font-bold" glow>
              Open Full Chart Analytics
            </Button>
          </div>
        </Card>

        {/* AI Coach Recommendations */}
        <Card className="bg-gradient-to-b from-[#111827] to-[#080B14] border border-[#7C3AED]/30">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 rounded-xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 flex items-center justify-center text-[#06B6D4]">
              <Brain size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold font-display text-[#F8FAFC]">AI Coach Focus</h3>
              <p className="text-[11px] text-[#94A3B8]">Personalized Recommendations</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/25 space-y-1">
              <h4 className="font-bold text-[#F59E0B] text-xs uppercase tracking-wider">Critical Focus Point</h4>
              <p className="text-xs text-[#F8FAFC]/90 leading-relaxed">Quantify impact metrics in your STAR responses (e.g. latency reductions, revenue gain%).</p>
            </div>
            
            <div className="p-4 rounded-xl bg-[#10B981]/10 border border-[#10B981]/25 space-y-1">
              <h4 className="font-bold text-[#10B981] text-xs uppercase tracking-wider">Top Strength</h4>
              <p className="text-xs text-[#F8FAFC]/90 leading-relaxed">Exceptional technical accuracy when explaining system state management and API design.</p>
            </div>

            <Button 
              onClick={() => {
                const allWeaknesses = history.flatMap(h => h.weaknesses || []);
                const uniqueWeaknesses = Array.from(new Set(allWeaknesses)).slice(0, 5).join(' | ');
                
                if (!uniqueWeaknesses) {
                  alert("Please complete at least one mock interview first so we can analyze your focus areas!");
                  return;
                }
                
                navigate('/dashboard/interview', { 
                  state: { 
                    ...useStore.getState().profile, 
                    isDrillMode: true, 
                    historicalWeaknesses: uniqueWeaknesses 
                  } 
                });
              }} 
              className="w-full mt-2 font-bold text-xs shadow-md" 
              variant="secondary"
            >
              Start Rapid Target Drill 🎯
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}


// Mock functions removed to avoid conflicts with lucide-react imports.

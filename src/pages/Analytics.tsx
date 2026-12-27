import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Clock, 
  Flame, 
  Award, 
  CheckCircle, 
  ChevronRight, 
  Play,
  Calendar,
  Brain,
  Layers,
  Sliders
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell 
} from 'recharts';
import { useNavigate } from 'react-router-dom';

export default function Analytics() {
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const rawHistory = useStore((state) => state.history);

  // Filters state
  const [dateRange, setDateRange] = useState<'all' | '7days' | '30days'>('all');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');

  // User Isolation & Filtering
  const filteredHistory = useMemo(() => {
    const currentUserEmail = user?.email || '';
    
    // Ensure user isolation if email is set
    let records = rawHistory.filter(h => !h.userId || !currentUserEmail || h.userId === currentUserEmail);

    // Date Range Filter
    if (dateRange !== 'all') {
      const now = Date.now();
      const cutoffDays = dateRange === '7days' ? 7 : 30;
      const cutoffMs = cutoffDays * 24 * 60 * 60 * 1000;
      records = records.filter(h => {
        const itemTime = h.date && !isNaN(Date.parse(h.date)) ? Date.parse(h.date) : now;
        return (now - itemTime) <= cutoffMs;
      });
    }

    // Role Filter
    if (selectedRole !== 'all') {
      records = records.filter(h => h.role === selectedRole);
    }

    // Difficulty Filter
    if (selectedDifficulty !== 'all') {
      records = records.filter(h => (h.difficulty || 'Intermediate').toLowerCase() === selectedDifficulty.toLowerCase());
    }

    return records;
  }, [rawHistory, user?.email, dateRange, selectedRole, selectedDifficulty]);

  // Unique roles in history for dropdown
  const uniqueRoles = useMemo(() => {
    return Array.from(new Set(rawHistory.map(h => h.role).filter(Boolean)));
  }, [rawHistory]);

  // Defensive Dynamic Calculations (NEVER NaN)
  const totalInterviews = filteredHistory.length;

  const validScores = useMemo(() => {
    return filteredHistory
      .map(h => Number(h.overallScore ?? h.score))
      .filter(s => !isNaN(s) && s > 0);
  }, [filteredHistory]);

  const averageScoreStr = useMemo(() => {
    if (validScores.length === 0) return 'No interviews yet';
    const sum = validScores.reduce((acc, curr) => acc + curr, 0);
    return `${(sum / validScores.length).toFixed(1)}/100`;
  }, [validScores]);

  // Duration seconds total
  const totalSeconds = useMemo(() => {
    return filteredHistory.reduce((acc, curr) => {
      if (curr.durationSeconds && !isNaN(Number(curr.durationSeconds))) {
        return acc + Number(curr.durationSeconds);
      }
      // Parse string fallback (e.g. "12 min 30 sec")
      const minMatch = (curr.duration || '').match(/(\d+)\s*min/);
      const secMatch = (curr.duration || '').match(/(\d+)\s*sec/);
      const m = minMatch ? parseInt(minMatch[1], 10) : 0;
      const s = secMatch ? parseInt(secMatch[1], 10) : 0;
      return acc + (m * 60 + s);
    }, 0);
  }, [filteredHistory]);

  const formattedTotalTime = useMemo(() => {
    if (totalSeconds === 0) return '0m';
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  }, [totalSeconds]);

  // Practice Streak calculation (based on ISO timestamps)
  const practiceStreak = useMemo(() => {
    if (filteredHistory.length === 0) return '0 Days';
    const getStartOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const today = getStartOfDay(new Date());

    const dates = [...new Set(filteredHistory.map(h => {
      const parsed = Date.parse(h.date);
      return isNaN(parsed) ? 0 : getStartOfDay(new Date(parsed));
    }))].filter(Boolean).sort((a, b) => b - a);

    if (dates.length === 0) return '0 Days';

    let streak = 0;
    let checkDate = today;
    const ONE_DAY = 86400000;

    if (dates.includes(checkDate)) {
      streak++;
      checkDate -= ONE_DAY;
    } else if (dates.includes(checkDate - ONE_DAY)) {
      checkDate -= ONE_DAY;
    }

    while (dates.includes(checkDate)) {
      if (streak === 0 && dates.includes(checkDate)) streak++;
      else streak++;
      checkDate -= ONE_DAY;
    }

    return `${streak} Day${streak !== 1 ? 's' : ''}`;
  }, [filteredHistory]);

  // Score Trend Chart Data
  const scoreTrendData = useMemo(() => {
    return [...filteredHistory]
      .reverse()
      .map((item) => {
        const parsedDate = Date.parse(item.date);
        const dateFormatted = !isNaN(parsedDate)
          ? new Date(parsedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          : 'Session';
        return {
          date: dateFormatted,
          score: Number(item.overallScore ?? item.score) || 70,
          role: item.role,
        };
      });
  }, [filteredHistory]);

  // Weekly Practice Time Data (Last 7 Days)
  const practiceTimeData = useMemo(() => {
    const getStartOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const today = getStartOfDay(new Date());

    const daysArr = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (6 - i));
      return {
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dateObj: d,
        minutes: 0,
      };
    });

    filteredHistory.forEach(record => {
      const parsed = Date.parse(record.date);
      if (isNaN(parsed)) return;
      const recDate = getStartOfDay(new Date(parsed));
      const match = daysArr.find(d => d.dateObj.getTime() === recDate.getTime());
      if (match) {
        const mins = Math.round((Number(record.durationSeconds) || 300) / 60);
        match.minutes += mins;
      }
    });

    return daysArr;
  }, [filteredHistory]);

  // Category performance breakdown
  const categoryScores = useMemo(() => {
    if (filteredHistory.length === 0) {
      return [
        { category: 'Technical Accuracy', score: 0, fill: '#7C3AED' },
        { category: 'Communication', score: 0, fill: '#06B6D4' },
        { category: 'Problem Solving', score: 0, fill: '#10B981' },
        { category: 'Clarity', score: 0, fill: '#F59E0B' },
      ];
    }

    const calcCategory = (getter: (h: any) => number) => {
      const vals = filteredHistory.map(getter).filter(v => !isNaN(v) && v > 0);
      if (vals.length === 0) return 0;
      return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    };

    return [
      { category: 'Technical Accuracy', score: calcCategory(h => Number(h.technicalScore ?? h.skills?.find((s: any) => s.subject === 'Technical Depth')?.score ?? h.overallScore ?? h.score)), fill: '#7C3AED' },
      { category: 'Communication', score: calcCategory(h => Number(h.communicationScore ?? h.skills?.find((s: any) => s.subject === 'Communication')?.score ?? h.overallScore ?? h.score)), fill: '#06B6D4' },
      { category: 'Problem Solving', score: calcCategory(h => Number(h.problemSolvingScore ?? h.skills?.find((s: any) => s.subject === 'Problem Solving')?.score ?? h.overallScore ?? h.score)), fill: '#10B981' },
      { category: 'Clarity', score: calcCategory(h => Number(h.clarityScore ?? h.skills?.find((s: any) => s.subject === 'Clarity')?.score ?? h.overallScore ?? h.score)), fill: '#F59E0B' },
    ];
  }, [filteredHistory]);

  const customTooltipStyle = {
    background: 'rgba(17, 24, 39, 0.95)',
    border: '1px solid rgba(124, 58, 237, 0.3)',
    borderRadius: '12px',
    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)',
    color: '#F8FAFC',
    fontFamily: 'Inter, sans-serif',
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto text-[#F8FAFC]">
      
      {/* Header & Filter Toolbar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-display font-extrabold flex items-center gap-3 text-[#F8FAFC]">
            <TrendingUp className="text-[#06B6D4]" /> Analytics & Persistent Metrics
          </h1>
          <p className="text-[#94A3B8] mt-1 text-sm">Real-time performance tracking for {user?.name || 'Authenticated Candidate'}.</p>
        </div>

        {/* Interactive Filters Toolbar */}
        <div className="flex flex-wrap items-center gap-3 bg-[#111827] p-2 rounded-2xl border border-white/10 shadow-lg">
          
          {/* Date Filter */}
          <div className="flex items-center gap-1.5 text-xs font-semibold px-2 text-[#94A3B8]">
            <Calendar size={14} className="text-[#7C3AED]" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
              className="bg-[#080B14] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-[#F8FAFC] focus:outline-none cursor-pointer"
            >
              <option value="all">All Time</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
            </select>
          </div>

          {/* Role Filter */}
          {uniqueRoles.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs font-semibold px-2 text-[#94A3B8]">
              <Layers size={14} className="text-[#06B6D4]" />
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="bg-[#080B14] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-[#F8FAFC] focus:outline-none cursor-pointer"
              >
                <option value="all">All Roles</option>
                {uniqueRoles.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          )}

          {/* Difficulty Filter */}
          <div className="flex items-center gap-1.5 text-xs font-semibold px-2 text-[#94A3B8]">
            <Sliders size={14} className="text-[#10B981]" />
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="bg-[#080B14] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-[#F8FAFC] focus:outline-none cursor-pointer"
            >
              <option value="all">All Difficulties</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

        </div>
      </div>

      {/* Grid KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Average Score', value: averageScoreStr, icon: <Award className="text-[#06B6D4]" size={24} />, desc: 'Calculated across finished sessions' },
          { label: 'Total Practice Time', value: formattedTotalTime, icon: <Clock className="text-[#10B981]" size={24} />, desc: 'Active voice & scenario time' },
          { label: 'Practice Streak', value: practiceStreak, icon: <Flame className="text-[#F59E0B]" size={24} />, desc: 'Consecutive daily prep streak' },
          { label: 'Sessions Completed', value: `${totalInterviews} session${totalInterviews !== 1 ? 's' : ''}`, icon: <CheckCircle className="text-[#7C3AED]" size={24} />, desc: 'Verified mock sessions' },
        ].map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="relative overflow-hidden bg-[#111827] border border-white/10 hover:border-[#7C3AED]/40 transition-all shadow-xl group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-bl-[50px] -z-10 group-hover:bg-[#7C3AED]/10 transition-colors" />
              <div className="flex justify-between items-start mb-4">
                <div className="p-2.5 bg-[#080B14] border border-white/5 rounded-xl">{kpi.icon}</div>
              </div>
              <p className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1">{kpi.label}</p>
              <h3 className="text-2xl md:text-3xl font-extrabold font-display tracking-tight text-[#F8FAFC] mb-2">{kpi.value}</h3>
              <p className="text-xs text-[#94A3B8] leading-relaxed">{kpi.desc}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Charts & Content */}
      {totalInterviews === 0 ? (
        /* Empty State */
        <Card className="p-12 text-center bg-[#111827] border border-white/10 rounded-3xl space-y-6 max-w-2xl mx-auto shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 flex items-center justify-center text-[#06B6D4] mx-auto shadow-xl">
            <Award size={32} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold font-display text-[#F8FAFC]">No interviews yet</h2>
            <p className="text-sm text-[#94A3B8] max-w-md mx-auto leading-relaxed">
              Complete your first AI mock session to generate instant scorecards, trend charts, and STAR performance metrics!
            </p>
          </div>
          <Button onClick={() => navigate('/dashboard/setup')} size="lg" glow className="gap-2 text-sm font-bold">
            <Play size={18} fill="currentColor" /> Start First Mock Session
          </Button>
        </Card>
      ) : (
        <>
          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Score Trend Chart */}
            <Card className="lg:col-span-2 bg-[#111827] border border-white/10">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold font-display text-[#F8FAFC]">Interview Score Trend</h3>
                  <p className="text-xs text-[#94A3B8]">Historical performance score progression</p>
                </div>
                <TrendingUp size={20} className="text-[#7C3AED]" />
              </div>
              <div className="h-72 w-full">
                {scoreTrendData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={scoreTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.01}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
                      <Tooltip contentStyle={customTooltipStyle} formatter={(value) => [`${value}/100`, 'Score']} />
                      <Area type="monotone" dataKey="score" stroke="#7C3AED" strokeWidth={3} fillOpacity={1} fill="url(#scoreColor)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center border border-dashed border-white/10 rounded-xl bg-[#080B14]/50">
                    <p className="text-[#94A3B8] text-sm">No interviews yet</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Practice Time Tracker */}
            <Card className="bg-[#111827] border border-white/10">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold font-display text-[#F8FAFC]">Weekly Practice</h3>
                  <p className="text-xs text-[#94A3B8]">Prep minutes logged per day</p>
                </div>
                <Clock size={20} className="text-[#06B6D4]" />
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={practiceTimeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="timeColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.01}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={customTooltipStyle} formatter={(value) => [`${value} minutes`, 'Practice Time']} />
                    <Area type="monotone" dataKey="minutes" stroke="#06B6D4" strokeWidth={2.5} fillOpacity={1} fill="url(#timeColor)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Grid Bottom Layout: Core Competencies and Recent logs */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Core Competencies */}
            <Card className="lg:col-span-1 bg-[#111827] border border-white/10">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold font-display text-[#F8FAFC]">Skill Performance</h3>
                  <p className="text-xs text-[#94A3B8]">Evaluated capability scores</p>
                </div>
                <Brain size={20} className="text-[#06B6D4]" />
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryScores} layout="vertical" margin={{ left: -10, right: 10, top: 0, bottom: 0 }}>
                    <XAxis type="number" domain={[0, 100]} hide />
                    <YAxis dataKey="category" type="category" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} width={115} />
                    <Tooltip contentStyle={customTooltipStyle} formatter={(value) => [`${value}%`, 'Score']} />
                    <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={12}>
                      {categoryScores.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Detailed Logs */}
            <Card className="lg:col-span-2 bg-[#111827] border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold font-display text-[#F8FAFC]">Recent Interview Sessions</h3>
                <span className="text-xs text-[#94A3B8] font-mono">{filteredHistory.length} Record{filteredHistory.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="space-y-3 max-h-[16.5rem] overflow-y-auto pr-1">
                {filteredHistory.map((record) => {
                  const scoreVal = Number(record.overallScore ?? record.score) || 75;
                  const dateStr = record.date && !isNaN(Date.parse(record.date))
                    ? new Date(record.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : 'Recent Session';

                  return (
                    <div 
                      key={record.id}
                      onClick={() => navigate('/dashboard/history')}
                      className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-[#080B14]/80 hover:border-[#7C3AED]/40 hover:bg-[#080B14] transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 flex items-center justify-center font-bold text-[#06B6D4] font-display text-sm group-hover:scale-105 transition-transform">
                          {scoreVal}
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm text-[#F8FAFC] group-hover:text-[#06B6D4] transition-colors">{record.role}</h4>
                          <p className="text-xs text-[#94A3B8]">{record.company || 'Tech Company'} • {record.interviewType || record.type} • {dateStr}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-white/5 border border-white/10 text-[#94A3B8]">
                          {record.difficulty || 'Intermediate'}
                        </span>
                        <span className="text-xs text-[#94A3B8] font-mono">{record.duration}</span>
                        <ChevronRight size={16} className="text-[#94A3B8] group-hover:text-[#F8FAFC] transition-colors" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </>
      )}

      {/* Quick Launch CTA */}
      <Card className="bg-gradient-to-r from-[#7C3AED]/20 via-[#111827] to-[#06B6D4]/20 border border-[#7C3AED]/30 p-8 flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl">
        <div className="space-y-1 text-center md:text-left">
          <h3 className="text-xl font-bold font-display text-[#F8FAFC]">Ready for your next mock interview?</h3>
          <p className="text-sm text-[#94A3B8] max-w-xl">Configure an adaptive AI session tailored to your target role to continuously improve your metrics.</p>
        </div>
        <Button
          onClick={() => navigate('/dashboard/setup')} 
          glow
          className="gap-2 text-sm font-bold shrink-0"
        >
          <Play size={16} fill="currentColor" /> Start Mock Session
        </Button>
      </Card>

    </div>
  );
}



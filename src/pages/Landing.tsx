import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ArrowRight, Bot, BrainCircuit, Target, Briefcase, ChevronRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Landing() {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <div className="relative min-h-screen pt-24 overflow-hidden bg-[#080B14] text-[#F8FAFC]">
      {/* Background Aurora & Glowing Orbs */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="aurora-bg absolute inset-0 opacity-40" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[#7C3AED]/15 rounded-full blur-[160px] animate-pulse-glow" />
        <div className="absolute top-2/3 right-10 w-[500px] h-[500px] bg-[#06B6D4]/12 rounded-full blur-[150px]" />
        <div className="absolute bottom-10 left-10 w-[450px] h-[450px] bg-[#7C3AED]/10 rounded-full blur-[140px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-16 pb-32">
        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto space-y-8 relative z-10">
          
          {/* Glowing Badge */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#111827]/90 border border-[#06B6D4]/30 shadow-[0_0_20px_rgba(6,182,212,0.25)] text-xs font-semibold text-[#06B6D4] backdrop-blur-md"
          >
            <Sparkles size={14} className="animate-spin-slow text-[#06B6D4]" />
            <span>Next-Gen AI Voice & Technical Mock Interviews</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#06B6D4] animate-ping" />
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-5xl md:text-7xl font-display font-extrabold tracking-tight text-[#F8FAFC] leading-[1.1]"
          >
            Practice Interviews That <br className="hidden md:block" />
            <span className="text-gradient drop-shadow-md">Feel Super Real.</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="text-lg md:text-xl text-[#94A3B8] max-w-2xl mx-auto leading-relaxed font-normal"
          >
            Stop practicing with static question banks. Meet your personal AI interview panel that adapts in real time, evaluates STAR responses, and coaches you to land top tech offers.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link to="/login" className="w-full sm:w-auto">
              <Button size="lg" glow className="w-full sm:w-auto gap-2.5 text-lg shadow-xl shadow-[#7C3AED]/30">
                Start Free Mock Interview <ArrowRight size={20} />
              </Button>
            </Link>
            <a href="#how-it-works" className="w-full sm:w-auto">
              <Button size="lg" variant="cyan" className="w-full sm:w-auto gap-2 text-lg">
                Try Live Sandbox <Sparkles size={18} className="text-[#06B6D4]" />
              </Button>
            </a>
          </motion.div>

          {/* Social Proof Stats */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="pt-12 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-3xl mx-auto border-t border-white/10 mt-12"
          >
            {[
              { label: 'Interviews Practice', value: '15,000+' },
              { label: 'STAR Format Lift', value: '+42%' },
              { label: 'Offer Rate Success', value: '89%' },
              { label: 'Avg User Rating', value: '4.95 / 5' }
            ].map((stat, i) => (
              <div key={i} className="text-center space-y-1">
                <p className="text-2xl md:text-3xl font-display font-extrabold text-[#F8FAFC]">{stat.value}</p>
                <p className="text-xs text-[#94A3B8] font-medium">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Interactive Sandbox Section */}
        <div id="how-it-works" className="mt-32 max-w-4xl mx-auto scroll-mt-28">
          <SandboxDemo />
        </div>

        {/* Feature Cards Grid */}
        <div id="features" className="grid md:grid-cols-3 gap-6 mt-32 relative z-20 scroll-mt-28">
          {[
            {
              icon: <Bot className="text-[#06B6D4]" size={30} />,
              title: "Adaptive AI Panel",
              desc: "Asks intelligent follow-up questions tailored directly to your answers, exactly like senior tech leads."
            },
            {
              icon: <Target className="text-[#10B981]" size={30} />,
              title: "STAR Scorecard Audit",
              desc: "Instant breakdown of Situation, Task, Action, and Result completeness with concrete improvement steps."
            },
            {
              icon: <BrainCircuit className="text-[#7C3AED]" size={30} />,
              title: "Adaptive Weakness Memory",
              desc: "Remembers past mistake trends across interviews to re-test you on growth areas until perfected."
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
            >
              <Card className="h-full bg-[#111827]/90 border border-white/10 hover:border-[#7C3AED]/40 hover:shadow-[0_15px_35px_-10px_rgba(124,58,237,0.25)] transition-all group">
                <div className="w-14 h-14 rounded-2xl bg-[#080B14] border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:border-[#06B6D4]/40 transition-all shadow-inner">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3 text-[#F8FAFC]">{feature.title}</h3>
                <p className="text-[#94A3B8] leading-relaxed text-sm font-normal">{feature.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Internship Recommendation Section */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-32 relative"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#7C3AED]/15 via-transparent to-[#06B6D4]/15 rounded-[3rem] -z-10 blur-3xl" />
          <Card className="p-8 md:p-12 rounded-[2.5rem] bg-[#111827]/90 border border-[#7C3AED]/30 flex flex-col md:flex-row items-center gap-12 shadow-2xl">
            <div className="flex-1 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#06B6D4]/15 border border-[#06B6D4]/30 text-[#06B6D4] text-xs font-bold uppercase tracking-wider">
                <Briefcase size={16} /> Internship AI Matcher
              </div>
              <h2 className="text-3xl md:text-5xl font-display font-extrabold text-[#F8FAFC] leading-tight">
                Know where you stand. <br/>Apply with total confidence.
              </h2>
              <p className="text-base text-[#94A3B8] leading-relaxed">
                Our Internship Recommendation engine continuously analyzes your STAR scorecards, technical depth, and communication skills to match you with suitable engineering and product roles.
              </p>
              <Link to="/login">
                <Button variant="secondary" className="gap-2 text-sm font-bold shadow-lg shadow-[#06B6D4]/20">
                  Explore Opportunities <ChevronRight size={18}/>
                </Button>
              </Link>
            </div>
            
            <div className="flex-1 w-full relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-[#7C3AED]/30 to-[#06B6D4]/30 rounded-2xl blur-xl" />
              <div className="relative bg-[#080B14]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                  <span className="font-medium text-[#94A3B8] text-sm">Readiness Scorecard</span>
                  <span className="px-3 py-1 text-xs rounded-full bg-[#10B981]/20 text-[#10B981] font-bold border border-[#10B981]/30">High Ready (88%)</span>
                </div>
                <div className="space-y-3">
                  {[
                    { name: 'Stripe', role: 'Frontend Software Engineering Intern', match: '94% Match' },
                    { name: 'Vercel', role: 'Full Stack Engineering Intern', match: '89% Match' },
                    { name: 'Linear', role: 'UI Components Developer Intern', match: '86% Match' }
                  ].map(company => (
                    <motion.div 
                      whileHover={{ scale: 1.02, x: 4 }}
                      key={company.name} 
                      className="flex items-center gap-3.5 p-3 rounded-xl bg-[#111827] border border-white/5 hover:border-[#06B6D4]/30 transition-all cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#7C3AED] to-[#06B6D4] flex items-center justify-center font-bold text-white shadow-md">
                        {company.name[0]}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm text-[#F8FAFC]">{company.name}</p>
                        <p className="text-xs text-[#94A3B8] truncate">{company.role}</p>
                      </div>
                      <span className="px-2.5 py-1 text-[11px] rounded-lg bg-[#10B981]/15 text-[#10B981] font-bold border border-[#10B981]/30 shrink-0">
                        {company.match}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Pricing Section */}
        <div id="pricing" className="mt-32 space-y-12 scroll-mt-28">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl md:text-5xl font-display font-extrabold text-[#F8FAFC]">Simple, transparent pricing.</h2>
            <p className="text-[#94A3B8] text-base">Choose the plan that fits your interview preparation goals.</p>
            
            {/* Billing Toggle Switch */}
            <div className="inline-flex items-center gap-2 bg-[#111827] border border-white/10 p-1.5 rounded-full relative z-20 shadow-xl">
              <button
                type="button"
                onClick={() => setIsYearly(false)}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  !isYearly 
                    ? 'bg-[#7C3AED] text-white shadow-lg shadow-[#7C3AED]/30' 
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                Billed Monthly
              </button>
              <button
                type="button"
                onClick={() => setIsYearly(true)}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  isYearly 
                    ? 'bg-[#7C3AED] text-white shadow-lg shadow-[#7C3AED]/30' 
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                Billed Annually
                <span className="bg-[#10B981]/20 border border-[#10B981]/30 text-[#10B981] text-[9px] px-2 py-0.5 rounded font-extrabold uppercase">Save 37%</span>
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Plan */}
            <motion.div
              initial={{ opacity: 0, x: -25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <Card className="p-8 h-full flex flex-col justify-between bg-[#111827]/80 border-white/10 hover:border-[#94A3B8]/30">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-[#F8FAFC]">Starter Plan</h3>
                    <p className="text-[#94A3B8] text-xs mt-1">Perfect for trying out AI interview screens.</p>
                  </div>
                  <div className="flex flex-col gap-1 text-[#F8FAFC]">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold font-display">₹0</span>
                      <span className="text-[#94A3B8] text-sm font-medium">/ month</span>
                    </div>
                  </div>
                  <div className="h-px bg-white/10" />
                  <ul className="space-y-3.5 text-sm text-[#F8FAFC]/90">
                    <li className="flex items-center gap-3">
                      <CheckCircle2 className="text-[#10B981]" size={16} /> 3 full-length mock interviews
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle2 className="text-[#10B981]" size={16} /> STAR framework score audit
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle2 className="text-[#10B981]" size={16} /> Standard AI Coach feedback
                    </li>
                  </ul>
                </div>
                <Link to="/login" className="mt-8 block">
                  <Button variant="outline" className="w-full">Get Started Free</Button>
                </Link>
              </Card>
            </motion.div>

            {/* Pro Plan */}
            <motion.div
              initial={{ opacity: 0, x: 25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] rounded-3xl blur-md -z-10 opacity-60" />
              <Card className="p-8 h-full flex flex-col justify-between bg-[#111827] border-2 border-[#7C3AED] relative z-10 shadow-2xl">
                <div className="absolute top-4 right-4 bg-[#7C3AED]/25 border border-[#7C3AED]/50 text-[#06B6D4] text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full shadow-md">
                  Most Popular
                </div>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-[#F8FAFC]">Pro Unlimited</h3>
                    <p className="text-[#94A3B8] text-xs mt-1">For serious job seekers aiming for top tech roles.</p>
                  </div>
                  <div className="flex flex-col gap-1 text-[#F8FAFC]">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold font-display">
                        ₹{isYearly ? '125' : '199'}
                      </span>
                      <span className="text-[#94A3B8] text-sm font-medium">/ month</span>
                    </div>
                    {isYearly && (
                      <p className="text-[11px] text-[#10B981] font-semibold mt-0.5">Billed annually (₹1,499/year)</p>
                    )}
                  </div>
                  <div className="h-px bg-white/10" />
                  <ul className="space-y-3.5 text-sm text-[#F8FAFC]">
                    <li className="flex items-center gap-3">
                      <CheckCircle2 className="text-[#06B6D4]" size={16} /> Unlimited voice mock interviews
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle2 className="text-[#06B6D4]" size={16} /> Adaptive weakness memory drills
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle2 className="text-[#06B6D4]" size={16} /> Resume analyzer & match score
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle2 className="text-[#06B6D4]" size={16} /> Historical trends & PDF exports
                    </li>
                  </ul>
                </div>
                <Link to="/login" className="mt-8 block">
                  <Button className="w-full shadow-lg shadow-[#7C3AED]/40" glow>Upgrade to Pro</Button>
                </Link>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}


// Interactive Sandbox Demo Component
function SandboxDemo() {
  const navigate = useNavigate();
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [loadingStep, setLoadingStep] = useState(0);

  const questions = [
    {
      q: "How do you handle scaling bottlenecks in a database-heavy web app?",
      sample: "I would start by implementing caching for read-heavy operations using Redis, then analyze queries to add proper database indexing. If write load is still high, I'd split reads/writes via replication, and shard the database by tenant ID to scale out horizontally.",
      verdict: "Strong architectural trade-off descriptions.",
      score: "8.6/10",
      strengths: ["Clear database sharding logic.", "Logical scaling escalation starting from caches to replicas."],
      gaps: ["Could mention consistent hashing for distributed caches or write conflicts in master-slave setups."]
    },
    {
      q: "Tell me about a time you had to deliver a system under extremely tight deadlines.",
      sample: "We had to ship our checkout flow under a 2-week deadline. I worked with the product manager to trim non-critical components, created a modular API contract so frontend/backend could build in parallel, and automated tests to catch regressions daily. We shipped 1 day early with zero P0 bugs.",
      verdict: "Good STAR framework application, though metrics could be stronger.",
      score: "7.8/10",
      strengths: ["Excellent task priority reduction.", "Strong collaborative API mock contracts."],
      gaps: ["No clear mention of financial metrics or system load before vs after launch."]
    }
  ];

  const handleStartAnalyze = () => {
    setStep(2);
    setLoadingStep(0);
  };

  useEffect(() => {
    if (step !== 2) return;

    const intervals = [
      setTimeout(() => setLoadingStep(1), 700),
      setTimeout(() => setLoadingStep(2), 1400),
      setTimeout(() => setLoadingStep(3), 2100),
      setTimeout(() => setStep(3), 2800),
    ];

    return () => intervals.forEach(clearTimeout);
  }, [step]);

  const loadProgressMessages = [
    "Tokenizing answer logs...",
    "Running STAR compliance audit...",
    "Compiling feedback metrics...",
    "Finalizing report scorecard..."
  ];

  return (
    <Card className="border border-[#7C3AED]/30 bg-[#111827]/90 relative overflow-hidden p-8 shadow-2xl rounded-3xl">
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#7C3AED]/10 rounded-full blur-3xl -z-10" />
      
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="text-[#06B6D4] animate-pulse" size={20} />
        <span className="text-xs uppercase font-extrabold text-[#06B6D4] tracking-widest">Interactive AI Sandbox</span>
      </div>

      {step === 0 && (
        <div className="space-y-6">
          <div>
            <h3 className="text-2xl font-bold font-display text-[#F8FAFC]">Try a Mini AI Mock Interview</h3>
            <p className="text-sm text-[#94A3B8] mt-1">Select a prompt below and answer as you would in a real technical screen.</p>
          </div>

          <div className="space-y-3">
            {questions.map((q, idx) => (
              <motion.div 
                whileHover={{ scale: 1.01, x: 4 }}
                key={idx}
                onClick={() => { setQuestionIndex(idx); setStep(1); setUserAnswer(''); }}
                className="p-4 rounded-xl border border-white/10 bg-[#080B14]/80 hover:border-[#06B6D4]/40 hover:bg-[#080B14] transition-all cursor-pointer flex justify-between items-center group shadow-md"
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#7C3AED] font-extrabold uppercase tracking-wider">Prompt #{idx + 1}</p>
                  <p className="text-sm font-semibold text-[#F8FAFC]/90 group-hover:text-[#F8FAFC] transition-colors">{q.q}</p>
                </div>
                <ChevronRight size={18} className="text-[#94A3B8] group-hover:text-[#06B6D4] transition-all group-hover:translate-x-1" />
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <button onClick={() => setStep(0)} className="text-xs text-[#94A3B8] hover:text-[#F8FAFC] transition-colors mb-2 flex items-center gap-1 cursor-pointer">← Go Back</button>
              <h3 className="text-lg font-bold font-display text-[#F8FAFC]">{questions[questionIndex].q}</h3>
            </div>
          </div>

          <div className="space-y-3">
            <textarea
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Type your response here..."
              className="w-full h-32 bg-[#080B14] border border-white/15 rounded-xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#7C3AED] transition-all placeholder:text-[#94A3B8]"
            />
            
            <div className="flex justify-between items-center gap-4">
              <button 
                onClick={() => setUserAnswer(questions[questionIndex].sample)}
                className="text-xs text-[#06B6D4] hover:underline font-semibold cursor-pointer"
              >
                💡 Paste Sample Answer
              </button>
              
              <Button 
                onClick={handleStartAnalyze} 
                disabled={!userAnswer.trim()} 
                size="sm"
                className="gap-1.5 shadow-lg shadow-[#7C3AED]/30"
              >
                Analyze Answer <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-12 h-12 border-4 border-[#7C3AED]/20 border-t-[#7C3AED] rounded-full animate-spin" />
          <p className="text-sm font-medium animate-pulse text-[#F8FAFC]">{loadProgressMessages[loadingStep]}</p>
          <p className="text-xs text-[#94A3B8]">InterviewIQ neural classifiers are scoring your credentials.</p>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pb-4 border-b border-white/10">
            <div>
              <button onClick={() => setStep(0)} className="text-xs text-[#94A3B8] hover:text-[#F8FAFC] transition-colors mb-2 cursor-pointer">← Start New Sandbox</button>
              <h3 className="text-lg font-bold font-display text-[#F8FAFC]">Mini Scorecard Report</h3>
              <p className="text-xs text-[#94A3B8] mt-0.5">Based on sample answer heuristics</p>
            </div>
            
            <div className="bg-[#080B14] border border-[#06B6D4]/30 rounded-xl p-3 px-5 text-center shrink-0 shadow-lg">
              <p className="text-[10px] text-[#94A3B8] uppercase font-extrabold tracking-wider mb-0.5">Estimated Score</p>
              <p className="text-2xl font-extrabold text-[#06B6D4]">{questions[questionIndex].score}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#10B981]/10 border border-[#10B981]/25 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#10B981]">Strengths Detected</h4>
              <ul className="space-y-1.5 text-xs text-[#F8FAFC]/90 list-disc list-inside">
                {questions[questionIndex].strengths.map((str, idx) => <li key={idx}>{str}</li>)}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/25 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#F59E0B]">Opportunities for Growth</h4>
              <ul className="space-y-1.5 text-xs text-[#F8FAFC]/90 list-disc list-inside">
                {questions[questionIndex].gaps.map((gap, idx) => <li key={idx}>{gap}</li>)}
              </ul>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#080B14] border border-white/10 flex items-center justify-between gap-4 flex-col sm:flex-row">
            <div>
              <p className="text-xs font-bold text-[#F8FAFC]">Want to record live audio and test real-time scaling scenarios?</p>
              <p className="text-[10px] text-[#94A3B8] mt-0.5">Create your profile and start practicing today.</p>
            </div>
            <button 
              onClick={() => navigate('/login')}
              className="px-4 py-2 text-xs font-bold bg-[#7C3AED] text-white rounded-lg hover:bg-[#6D28D9] shrink-0 transition-colors shadow-md cursor-pointer"
            >
              Sign up for Free
            </button>
          </div>
        </div>
      )}

    </Card>
  );
}



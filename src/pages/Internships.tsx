import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Briefcase, 
  Building2, 
  CheckCircle2, 
  XCircle, 
  ExternalLink, 
  Sparkles, 
  FileText, 
  Copy, 
  Check, 
  TrendingUp, 
  AlertCircle,
  FolderKanban
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';

interface InternshipRecommendation {
  company: string;
  role: string;
  type: string;
  match: number;
  status: string;
  gaps: string[];
  strengths: string[];
  applyLink: string;
  atsKeywords: string[];
}

export default function Internships() {
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const verifiedSkills = useStore((state) => state.verifiedSkills);

  // Recommendation catalog
  const recommendations: InternshipRecommendation[] = [
    {
      company: "Stripe",
      role: "Software Engineering Intern",
      type: "Remote",
      match: 88,
      status: "Highly Recommended",
      gaps: ["Advanced Distributed Systems", "API Idempotency"],
      strengths: ["API Design", "React", "Problem Solving"],
      applyLink: "https://stripe.com/jobs",
      atsKeywords: ["Consistent Hashing", "Idempotency", "Rate Limiting", "REST API Performance", "Distributed Consensus"]
    },
    {
      company: "Vercel",
      role: "Frontend Engineer Intern",
      type: "San Francisco / Remote",
      match: 94,
      status: "Perfect Match",
      gaps: ["Web Performance Audits"],
      strengths: ["React", "Next.js Architecture", "Communication"],
      applyLink: "https://vercel.com/careers",
      atsKeywords: ["Static Site Generation", "Edge Middleware", "Core Web Vitals", "Tailwind CSS", "React Server Components"]
    },
    {
      company: "Anthropic",
      role: "Research Engineer Intern",
      type: "San Francisco",
      match: 65,
      status: "Stretch Goal",
      gaps: ["ML Fundamentals", "Systems Programming", "CUDA Kernels"],
      strengths: ["Python", "Algorithms"],
      applyLink: "https://anthropic.com/careers",
      atsKeywords: ["PyTorch", "Tensor Operations", "CUDA Kernels", "Transformer Architectures", "High Performance Clusters"]
    }
  ];

  // Dynamically calculate gaps, strengths, and match score based on verifiedSkills
  const dynamicRecommendations = recommendations.map(rec => {
    const newlyVerified = rec.gaps.filter(g => verifiedSkills.includes(g));
    const remainingGaps = rec.gaps.filter(g => !verifiedSkills.includes(g));
    const updatedStrengths = [...rec.strengths, ...newlyVerified];
    const scoreBoost = newlyVerified.length * (Math.floor((100 - rec.match) / Math.max(rec.gaps.length, 1)));
    const dynamicMatch = Math.min(99, rec.match + scoreBoost);
    
    return {
      ...rec,
      gaps: remainingGaps,
      strengths: updatedStrengths,
      match: dynamicMatch,
    };
  });

  // States
  const [applications, setApplications] = useState<Record<string, string>>({
    Stripe: 'Not Applied',
    Vercel: 'Not Applied',
    Anthropic: 'Not Applied'
  });
  
  const [selectedJob, setSelectedJob] = useState<InternshipRecommendation | null>(null);
  const [activeTab, setActiveTab] = useState<'cover-letter' | 'ats-keywords'>('cover-letter');
  const [copied, setCopied] = useState(false);
  const [practiceGap, setPracticeGap] = useState<{ gap: string; company: string } | null>(null);

  const handleStatusChange = (company: string, nextStatus: string) => {
    setApplications(prev => ({ ...prev, [company]: nextStatus }));
  };

  const handleApplyNow = (job: InternshipRecommendation) => {
    window.open(job.applyLink, '_blank');
    handleStatusChange(job.company, 'Applied');
    setSelectedJob(job);
    setActiveTab('cover-letter');
  };

  const getCoverLetterText = (job: InternshipRecommendation) => {
    const candidateName = user?.name || 'Alex Mercer';
    const candidateEmail = user?.email || 'alex.mercer@gmail.com';
    const strengthsText = job.strengths.slice(0, 3).join(', ');
    
    return `Subject: Application for ${job.role} - ${candidateName}

Dear ${job.company} Hiring Team,

I am writing to express my enthusiastic interest in the ${job.role} position at ${job.company}. Having completed structured technical and behavioral assessments on InterviewIQ, I have validated strong competencies in ${strengthsText}, which align directly with the engineering principles practiced at ${job.company}.

Through rigorous, AI-led simulation runs, I successfully optimized mock architectural problems, demonstrating my capacity for technical reasoning and STAR-structured communication. I am highly motivated to bring this dedication and verified skill set to your engineering team.

Thank you for your time and consideration.

Sincerely,

${candidateName}
${candidateEmail}
Verifiable Prep Scorecard: ${user ? 'Verified Profile' : 'Starter Profile'}`;
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const triggerPracticeSession = (gap: string) => {
    setPracticeGap(null);
    navigate('/dashboard/setup', {
      state: {
        role: `${selectedJob?.role || 'Software Engineer'} (${gap} Focus)`,
        company: selectedJob?.company || '',
        interviewType: gap.toLowerCase().includes('distributed') || gap.toLowerCase().includes('systems') || gap.toLowerCase().includes('web') 
          ? 'Technical / System Design' 
          : 'Mixed'
      }
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 text-[#F8FAFC]">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold flex items-center gap-3 text-[#F8FAFC]">
            <Briefcase className="text-[#06B6D4]" /> Internship Recommendations
          </h1>
          <p className="text-[#94A3B8] mt-1 text-sm max-w-2xl">
            Based on your mock interview metrics and target credentials, our recommendation agent matches you with leading positions in tech.
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[10px] text-[#94A3B8] font-extrabold uppercase tracking-wider mb-1">Skill Gap Sniper System</p>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#7C3AED]/15 text-[#06B6D4] border border-[#7C3AED]/30 font-bold text-xs shadow-md">
            <Sparkles size={14} /> {verifiedSkills.length} Verified Skills
          </div>
        </div>
      </div>

      {/* Main List */}
      <div className="grid grid-cols-1 gap-6">
        {dynamicRecommendations.map((rec, i) => {
          const appStatus = applications[rec.company];
          return (
            <motion.div
              key={rec.company}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="bg-[#111827] border border-white/10 hover:border-[#7C3AED]/40 transition-all flex flex-col lg:flex-row gap-6 items-start lg:items-center relative overflow-hidden shadow-xl">
                
                {/* Visual Glow border if Top Pick */}
                {rec.match >= 90 && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#7C3AED] to-[#06B6D4]" />
                )}

                {/* Company Logo & Details */}
                <div className="flex items-center gap-4 min-w-[280px]">
                  <div className="w-16 h-16 rounded-2xl bg-[#080B14] border border-white/10 flex items-center justify-center text-3xl font-extrabold shadow-lg select-none">
                    {rec.company === 'Stripe' && <span className="text-[#06B6D4]">S</span>}
                    {rec.company === 'Vercel' && <span className="text-white">V</span>}
                    {rec.company === 'Anthropic' && <span className="text-[#7C3AED]">A</span>}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold text-[#F8FAFC]">{rec.company}</h3>
                      {rec.match >= 90 && (
                        <span className="flex items-center gap-1 px-2 py-0.5 bg-[#06B6D4]/20 border border-[#06B6D4]/40 text-[#06B6D4] text-[9px] font-extrabold uppercase rounded-md tracking-wider">
                          <Sparkles size={8} /> Top Pick
                        </span>
                      )}
                    </div>
                    <p className="text-[#94A3B8] font-medium text-sm mt-0.5">{rec.role}</p>
                    <p className="text-xs text-[#94A3B8] flex items-center gap-1 mt-1.5"><Building2 size={12}/> {rec.type}</p>
                  </div>
                </div>

                {/* Divider */}
                <div className="hidden lg:block w-px h-16 bg-white/10 mx-1" />

                {/* Strengths & Gaps (Interactive) */}
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
                  <div>
                    <p className="text-[10px] text-[#94A3B8] mb-2 font-bold uppercase tracking-wider">Validated Strengths</p>
                    <div className="flex flex-wrap gap-1.5">
                      {rec.strengths.map(s => (
                        <span key={s} className="px-2.5 py-1 text-xs rounded-lg bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 flex items-center gap-1 font-medium">
                          <CheckCircle2 size={12} className="text-[#10B981]" /> {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#94A3B8] mb-2 font-bold uppercase tracking-wider flex items-center gap-1.5">
                      Preparation Gaps 
                      <span className="text-[9px] text-[#06B6D4] font-extrabold uppercase">(Targeted Drill)</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {rec.gaps.length === 0 ? (
                        <span className="text-xs text-[#10B981] font-bold flex items-center gap-1"><CheckCircle2 size={14}/> All Gaps Cleared!</span>
                      ) : (
                        rec.gaps.map(g => (
                          <button 
                            key={g} 
                            type="button"
                            onClick={() => setPracticeGap({ gap: g, company: rec.company })}
                            className="px-2.5 py-1 text-xs rounded-lg bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/25 hover:border-[#7C3AED] hover:bg-[#7C3AED]/20 hover:text-[#06B6D4] transition-all flex items-center gap-1 cursor-pointer active:scale-95 group font-medium"
                          >
                            <XCircle size={12} className="group-hover:hidden" /> 
                            <Sparkles size={12} className="hidden group-hover:block" /> 
                            {g} <span className="opacity-0 group-hover:opacity-100 transition-opacity ml-1">🎯 Drill this</span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Divider */}
                <div className="hidden lg:block w-px h-16 bg-white/10 mx-1" />

                {/* Action CTA & Applications Tracker */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between lg:justify-center gap-4 w-full lg:w-auto shrink-0 border-t border-white/10 lg:border-none pt-4 lg:pt-0">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 bg-[#080B14] border border-white/10 px-2.5 py-1.5 rounded-xl text-xs font-semibold">
                      <FolderKanban size={13} className="text-[#06B6D4]" />
                      <select 
                        value={appStatus}
                        onChange={(e) => handleStatusChange(rec.company, e.target.value)}
                        className="bg-transparent border-none focus:outline-none text-[#F8FAFC] font-medium cursor-pointer"
                      >
                        <option value="Not Applied" className="bg-[#111827]">Not Applied</option>
                        <option value="Applied" className="bg-[#111827]">Applied</option>
                        <option value="Interviewing" className="bg-[#111827]">Interviewing</option>
                        <option value="Offered" className="bg-[#111827]">Offered</option>
                      </select>
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] text-[#94A3B8] font-bold uppercase tracking-wider">Match Score</p>
                      <p className={`text-xl font-extrabold font-display leading-tight ${rec.match > 80 ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>{rec.match}%</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Button 
                      type="button"
                      variant="outline"
                      onClick={() => { setSelectedJob(rec); setActiveTab('cover-letter'); }}
                      className="px-3 py-2 text-xs font-bold gap-1.5 flex-1 sm:flex-initial"
                    >
                      <Sparkles size={13} className="text-[#06B6D4]" /> Optimize
                    </Button>
                    <Button 
                      type="button"
                      onClick={() => handleApplyNow(rec)}
                      className="gap-1.5 flex-1 sm:flex-initial text-xs font-bold"
                    >
                      Apply Now <ExternalLink size={13} />
                    </Button>
                  </div>
                </div>

              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* AI Optimizer & Cover Letter Modal */}
      <AnimatePresence>
        {selectedJob && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#111827] border border-[#7C3AED]/30 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh] text-[#F8FAFC]"
            >
              
              {/* Modal Header */}
              <div className="p-6 border-b border-white/10 bg-[#080B14]/80 flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Building2 size={16} className="text-[#06B6D4]" />
                    <span className="text-xs font-bold text-[#94A3B8] uppercase tracking-widest">{selectedJob.company} Application Assistant</span>
                  </div>
                  <h3 className="text-xl font-bold font-display text-[#F8FAFC]">{selectedJob.role} Optimization</h3>
                </div>
                <button 
                  onClick={() => setSelectedJob(null)}
                  className="text-[#94A3B8] hover:text-[#F8FAFC] transition-colors text-lg font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Modal Tabs */}
              <div className="flex border-b border-white/10 bg-[#080B14]/40 text-sm font-medium px-4 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('cover-letter')}
                  className={`px-4 py-3 border-b-2 transition-all flex items-center gap-1.5 font-bold cursor-pointer ${
                    activeTab === 'cover-letter' 
                      ? 'border-[#7C3AED] text-[#06B6D4]' 
                      : 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  <FileText size={15} /> AI Cover Letter
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('ats-keywords')}
                  className={`px-4 py-3 border-b-2 transition-all flex items-center gap-1.5 font-bold cursor-pointer ${
                    activeTab === 'ats-keywords' 
                      ? 'border-[#7C3AED] text-[#06B6D4]' 
                      : 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  <TrendingUp size={15} /> ATS Resume Keywords
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 overflow-y-auto flex-1 space-y-4">
                {activeTab === 'cover-letter' ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-[#080B14] p-3.5 border border-white/10 rounded-xl">
                      <div className="flex items-center gap-2">
                        <Sparkles size={16} className="text-[#06B6D4] animate-pulse" />
                        <span className="text-xs font-bold text-[#F8FAFC]">Custom AI Generated Letter</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyText(getCoverLetterText(selectedJob))}
                        className="text-xs text-[#06B6D4] hover:underline flex items-center gap-1 font-bold cursor-pointer"
                      >
                        {copied ? <Check size={14} className="text-[#10B981]" /> : <Copy size={14} />}
                        {copied ? 'Copied!' : 'Copy to Clipboard'}
                      </button>
                    </div>

                    <pre className="p-4 bg-[#080B14] border border-white/10 rounded-xl text-xs text-[#F8FAFC]/90 font-mono whitespace-pre-wrap leading-relaxed max-h-[350px] overflow-y-auto">
                      {getCoverLetterText(selectedJob)}
                    </pre>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex gap-3 p-4 bg-[#06B6D4]/10 border border-[#06B6D4]/30 rounded-xl items-start">
                      <AlertCircle className="text-[#06B6D4] shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-sm font-bold text-[#F8FAFC] mb-1">ATS Optimization Strategy</h4>
                        <p className="text-xs text-[#94A3B8] leading-relaxed">
                          To bypass automated screening algorithms at {selectedJob.company}, ensure the following terms appear in your resume.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <p className="text-xs font-bold text-[#F8FAFC] uppercase tracking-wider">Target Keywords Checklist</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {selectedJob.atsKeywords.map((keyword) => (
                          <div 
                            key={keyword}
                            className="flex items-center gap-2.5 p-3 bg-[#080B14] border border-white/10 rounded-xl text-sm"
                          >
                            <span className="w-5 h-5 rounded-full bg-[#7C3AED]/20 flex items-center justify-center text-[#06B6D4] text-xs font-bold">✓</span>
                            <span className="font-medium text-[#F8FAFC]">{keyword}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-white/10 bg-[#080B14]/80 flex justify-end gap-3">
                <Button variant="ghost" onClick={() => setSelectedJob(null)}>Close</Button>
                <Button onClick={() => handleApplyNow(selectedJob)} glow>Apply Directly</Button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Practice Gap Confirmation Dialog */}
      <AnimatePresence>
        {practiceGap && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm text-[#F8FAFC]">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#111827] border border-[#7C3AED]/40 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-6"
            >
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 flex items-center justify-center text-[#06B6D4] shrink-0">
                  <Briefcase size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-display text-[#F8FAFC]">Targeted Skill Sniper</h3>
                  <p className="text-sm text-[#94A3B8] mt-1 leading-relaxed">
                    You are launching a micro-drill for <strong className="text-[#F8FAFC] font-semibold">{practiceGap.gap}</strong>.
                  </p>
                  <p className="text-xs text-[#94A3B8] mt-2">
                    Clearing this drill adds it to your Verified Skills and improves your match score for {practiceGap.company}.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button variant="ghost" onClick={() => setPracticeGap(null)}>Cancel</Button>
                <Button 
                  onClick={() => triggerPracticeSession(practiceGap.gap)}
                  glow
                  className="gap-2 text-xs font-bold"
                >
                  <Sparkles size={16} /> Launch Sniper Drill
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}


import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Play, UserCircle, Briefcase, BrainCircuit, ChevronDown } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const TARGET_ROLES = [
  "Software Engineer",
  "Software Developer",
  "Full Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "Web Developer",
  "Mobile App Developer (Android/iOS)",
  "Game Developer",
  "Embedded Software Engineer",
  "Systems Programmer",
  "AI Engineer",
  "Machine Learning Engineer",
  "Deep Learning Engineer",
  "Generative AI Engineer",
  "AI Agent Developer",
  "NLP Engineer",
  "Computer Vision Engineer",
  "Data Scientist",
  "Data Analyst",
  "Data Engineer",
  "MLOps Engineer",
  "Prompt Engineer",
  "DevOps Engineer",
  "Cloud Engineer",
  "Site Reliability Engineer (SRE)",
  "Platform Engineer",
  "Infrastructure Engineer",
  "Kubernetes Engineer",
  "Cloud Security Engineer",
  "Cybersecurity Analyst",
  "Security Engineer",
  "Penetration Tester",
  "Ethical Hacker",
  "SOC Analyst",
  "Incident Response Engineer",
  "Digital Forensics Analyst",
  "Security Consultant",
  "Network Engineer",
  "Systems Administrator",
  "IT Support Engineer",
  "Database Administrator (DBA)",
  "Network Security Engineer",
  "Solutions Engineer",
  "QA Engineer",
  "Software Test Engineer",
  "Automation Test Engineer",
  "Manual Test Engineer",
  "Performance Test Engineer",
  "Quality Analyst",
  "Product Manager",
  "Associate Product Manager",
  "Business Analyst",
  "Technical Program Manager",
  "Project Manager",
  "Scrum Master",
  "Product Analyst",
  "UI Designer",
  "UX Designer",
  "Product Designer",
  "Graphic Designer",
  "Interaction Designer",
];

export default function SetupInterview() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { company?: string; role?: string } | null;

  const [role, setRole] = useState(state?.role || TARGET_ROLES[0]);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [company, setCompany] = useState(state?.company || '');
  const [interviewType, setInterviewType] = useState('Technical / System Design');
  const [persona, setPersona] = useState('Sarah');
  const [enableMemory, setEnableMemory] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/dashboard/interview', {
      state: { role, company, interviewType, persona, enableMemory }
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 text-[#F8FAFC]">
      
      <div>
        <h1 className="text-3xl font-display font-extrabold text-[#F8FAFC]">Configure Mock Interview</h1>
        <p className="text-[#94A3B8] mt-1 text-sm">Tailor the AI Interviewer to match your target role and company requirements.</p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        
        <Card className="space-y-6 bg-[#111827] border border-white/10 shadow-xl">
          <div className="flex items-center gap-3 pb-4 border-b border-white/10">
            <div className="w-9 h-9 rounded-xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 flex items-center justify-center text-[#06B6D4]">
              <Briefcase size={20} />
            </div>
            <h2 className="text-xl font-bold font-display text-[#F8FAFC]">Role & Target Details</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 relative">
              <label className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Target Role</label>
              
              <div 
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className="w-full bg-[#080B14] border border-white/15 rounded-xl px-4 py-3 text-[#F8FAFC] flex justify-between items-center cursor-pointer focus:outline-none focus:border-[#7C3AED] transition-all"
              >
                <span className="font-semibold text-sm">{role}</span>
                <ChevronDown size={18} className={`text-[#94A3B8] transition-transform ${isRoleDropdownOpen ? 'rotate-180' : ''}`} />
              </div>

              {isRoleDropdownOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setIsRoleDropdownOpen(false)} 
                  />
                  <div className="absolute top-full left-0 mt-2 w-full bg-[#080B14] border border-[#7C3AED]/30 rounded-xl max-h-64 overflow-y-auto z-50 shadow-2xl">
                    {TARGET_ROLES.map(r => (
                      <div 
                        key={r}
                        onClick={() => {
                          setRole(r);
                          setIsRoleDropdownOpen(false);
                        }}
                        className={`px-4 py-2.5 cursor-pointer text-sm font-semibold transition-colors ${
                          role === r ? 'text-[#06B6D4] bg-[#7C3AED]/15' : 'text-[#F8FAFC]/90 hover:bg-white/5'
                        }`}
                      >
                        {r}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Target Company (Optional)</label>
              <input 
                type="text" 
                placeholder="e.g. Stripe, Google, Vercel" 
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full bg-[#080B14] border border-white/15 rounded-xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#7C3AED] transition-all placeholder:text-[#94A3B8]" 
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Interview Format</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {['Behavioral (STAR)', 'Technical / System Design', 'Mixed'].map((type) => (
                <div 
                  key={type} 
                  onClick={() => setInterviewType(type)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    interviewType === type 
                      ? 'bg-[#7C3AED]/20 border-[#7C3AED] text-[#F8FAFC] shadow-lg shadow-[#7C3AED]/15 font-bold' 
                      : 'bg-[#080B14] border-white/10 text-[#94A3B8] hover:border-white/25 hover:text-[#F8FAFC]'
                  }`}
                >
                  <p className="text-center text-xs tracking-wide">{type}</p>
                </div>
              ))}
            </div>

            <motion.div 
              key={interviewType}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 p-4 bg-[#080B14] border border-white/10 rounded-xl text-xs text-[#94A3B8] leading-relaxed"
            >
              {interviewType === 'Behavioral (STAR)' && (
                <p>💬 <strong className="text-[#F8FAFC]">Behavioral Mode:</strong> Evaluates soft skills, leadership achievements, conflict resolution strategies, and communication effectiveness parsed against the STAR framework.</p>
              )}
              {interviewType === 'Technical / System Design' && (
                <p>🏗️ <strong className="text-[#F8FAFC]">System Design Mode:</strong> Examines horizontal scalability, caching strategies, database partitioning, API protocol trade-offs, and distributed architectures.</p>
              )}
              {interviewType === 'Mixed' && (
                <p>⚡ <strong className="text-[#F8FAFC]">Hybrid Mode:</strong> Evaluates your profile across a balanced layout of peer-level soft skill scenarios and rigorous architectural whiteboard discussions.</p>
              )}
            </motion.div>
          </div>
        </Card>

        <Card className="space-y-6 bg-[#111827] border border-white/10 shadow-xl">
          <div className="flex items-center gap-3 pb-4 border-b border-white/10">
            <div className="w-9 h-9 rounded-xl bg-[#06B6D4]/20 border border-[#06B6D4]/40 flex items-center justify-center text-[#06B6D4]">
              <UserCircle size={20} />
            </div>
            <h2 className="text-xl font-bold font-display text-[#F8FAFC]">AI Interviewer Persona</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div 
              onClick={() => setPersona('Sarah')}
              className={`p-4 rounded-2xl border cursor-pointer transition-all relative overflow-hidden ${
                persona === 'Sarah'
                  ? 'border-[#7C3AED] bg-[#7C3AED]/15 text-[#F8FAFC] shadow-lg shadow-[#7C3AED]/15'
                  : 'border-white/10 bg-[#080B14] text-[#94A3B8] hover:border-white/20'
              }`}
            >
              {persona === 'Sarah' && (
                <div className="absolute top-3 right-3 w-2.5 h-2.5 bg-[#10B981] rounded-full animate-ping" />
              )}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-[#080B14] border border-white/10 flex items-center justify-center text-xl shadow-md">🤖</div>
                <div>
                  <h4 className="font-bold text-sm text-[#F8FAFC]">Sarah</h4>
                  <p className="text-xs text-[#94A3B8]">Strict & Analytical Senior Staff</p>
                </div>
              </div>
              <p className="text-xs text-[#94A3B8] leading-relaxed">Focuses heavily on edge cases, scaling bottlenecks, and presses for deep technical trade-off justifications.</p>
            </div>
            
            <div 
              onClick={() => setPersona('David')}
              className={`p-4 rounded-2xl border cursor-pointer transition-all relative overflow-hidden ${
                persona === 'David'
                  ? 'border-[#7C3AED] bg-[#7C3AED]/15 text-[#F8FAFC] shadow-lg shadow-[#7C3AED]/15'
                  : 'border-white/10 bg-[#080B14] text-[#94A3B8] hover:border-white/20'
              }`}
            >
              {persona === 'David' && (
                <div className="absolute top-3 right-3 w-2.5 h-2.5 bg-[#10B981] rounded-full animate-ping" />
              )}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-[#080B14] border border-white/10 flex items-center justify-center text-xl shadow-md">🤓</div>
                <div>
                  <h4 className="font-bold text-sm text-[#F8FAFC]">David</h4>
                  <p className="text-xs text-[#94A3B8]">Collaborative Engineering Lead</p>
                </div>
              </div>
              <p className="text-xs text-[#94A3B8] leading-relaxed">Acts like a collaborative peer. Expects key trade-off discussions, STAR structure, and clear system boundaries.</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4 bg-[#111827] border border-white/10">
          <div className="flex items-center gap-2">
            <BrainCircuit className="text-[#10B981]" />
            <h3 className="font-bold text-sm text-[#F8FAFC]">Adaptive Memory & Resume Context</h3>
          </div>
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input 
              type="checkbox" 
              checked={enableMemory} 
              onChange={(e) => setEnableMemory(e.target.checked)}
              className="w-5 h-5 rounded border-white/20 bg-[#080B14] accent-[#7C3AED]" 
            />
            <span className="text-xs text-[#94A3B8] font-medium">Enable AI Memory (Incorporate past interview weak areas & parsed resume skills into this session)</span>
          </label>
        </Card>

        <div className="flex justify-end pt-4">
          <Button type="submit" size="lg" glow className="w-full sm:w-auto gap-2.5 font-bold text-sm shadow-xl shadow-[#7C3AED]/30">
            <Play size={18} fill="currentColor" /> Launch Interview Session
          </Button>
        </div>

      </form>
    </div>
  );
}


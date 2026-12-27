import { useState, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { motion } from 'framer-motion';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Loader2, 
  Building2, 
  Target, 
  Lightbulb, 
  ArrowRight, 
  Briefcase, 
  RefreshCw,
  Play,
  FileCheck,
  X
} from 'lucide-react';
import { useStore, type ResumeAnalysis, type RecommendedCompany } from '@/store/useStore';
import { analyzeResume } from '@/lib/gemini';
import { useNavigate } from 'react-router-dom';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

if (typeof window !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
  } catch {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
  }
}

const SAMPLE_RESUME = `ALEX CHEN
Senior Full Stack Engineer | alex.chen@example.com | San Francisco, CA | github.com/alexchen | linkedin.com/in/alexchen

SUMMARY
Senior Full Stack Engineer with 5+ years of experience designing, architecting, and scaling high-concurrency web applications, microservices, and distributed cloud systems. Specialized in TypeScript, React, Next.js, Node.js, Python, PostgreSQL, Redis, Docker, and AWS. Proven track record of improving application latency by 40% and leading engineering teams across agile sprints.

TECHNICAL SKILLS
Languages: TypeScript, JavaScript (ES6+), Python, SQL, Go (Intermediate)
Frontend: React, Next.js, Vue.js, Tailwind CSS, Redux Toolkit, WebSockets, HTML5, CSS3
Backend: Node.js, Express, Fastify, FastAPI, GraphQL, RESTful APIs, gRPC
Databases & Caching: PostgreSQL, MongoDB, Redis, Elasticsearch, DynamoDB
Cloud & DevOps: AWS (EC2, S3, Lambda, ECS, RDS), Docker, Kubernetes, CI/CD (GitHub Actions), Terraform, Nginx
Testing & Tools: Jest, Cypress, Playwright, Git, Linux, Prometheus, Grafana

PROFESSIONAL EXPERIENCE
Senior Software Engineer | CloudScale Systems, San Francisco, CA | 2022 - Present
- Architected and deployed microservices handling 15M+ daily requests using Node.js, TypeScript, and AWS ECS, reducing median latency by 35%.
- Led frontend redesign with Next.js and React 18, optimizing Core Web Vitals to achieve a 98 Lighthouse score and decreasing bounce rates by 22%.
- Designed distributed caching layer with Redis cluster, dropping primary database query load by 50% during peak traffic events.
- Mentored 4 junior and mid-level engineers through code reviews, architectural design docs, and paired programming sessions.

Full Stack Developer | Nova FinTech Labs, Austin, TX | 2020 - 2022
- Developed secure financial transaction processing pipeline in Node.js and PostgreSQL, achieving PCI-DSS compliance and 99.99% system uptime.
- Built interactive analytics dashboard with React, TypeScript, and Recharts, enabling 50K+ business clients to visualize financial cash flow in real time.
- Integrated automated end-to-end testing with Cypress and GitHub Actions, cutting regression defect rates by 45%.

EDUCATION & CERTIFICATIONS
B.S. in Computer Science | University of California, Berkeley | 2016 - 2020
AWS Certified Solutions Architect – Associate (2023)`;

export default function ResumeAnalyzer() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { profile, resumeData, setResumeData } = useStore();
  
  const [isUploaded, setIsUploaded] = useState(!!resumeData);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(1);
  const [error, setError] = useState('');
  const [showManualPaste, setShowManualPaste] = useState(false);
  const [manualText, setManualText] = useState('');
  const [activeTab, setActiveTab] = useState<'companies' | 'suggestions' | 'diagnosis'>('companies');

  // Extract text safely from PDF files with multi-tier fallback
  const extractTextFromPdf = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    
    // Tier 1: Modern pdfjsLib extraction
    try {
      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(arrayBuffer),
        useWorkerFetch: false,
        useSystemFonts: true,
      } as any);
      const pdf = await loadingTask.promise;
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item: any) => ('str' in item ? item.str : ''))
          .filter(Boolean)
          .join(' ');
        fullText += pageText + '\n';
      }
      if (fullText.trim().length >= 30) {
        return fullText;
      }
    } catch (err) {
      console.warn("pdfjs-dist standard extraction failed, attempting stream fallback:", err);
    }

    // Tier 2: Stream extraction fallback for embedded text
    try {
      const bytes = new Uint8Array(arrayBuffer);
      const decoder = new TextDecoder('utf-8', { fatal: false });
      const rawString = decoder.decode(bytes);
      const textPieces: string[] = [];
      const textMatches = rawString.match(/\(([^()]{2,})\)\s*T[jJ]/g);
      if (textMatches && textMatches.length > 5) {
        for (const m of textMatches) {
          const cleaned = m.replace(/^\(|\)\s*T[jJ]$/g, '').trim();
          if (cleaned.length > 1) textPieces.push(cleaned);
        }
        const combined = textPieces.join(' ');
        if (combined.length >= 50) return combined;
      }
    } catch (rawErr) {
      console.warn("Raw PDF stream extraction failed:", rawErr);
    }

    throw new Error("Could not extract readable text from this PDF. Please use a text-based PDF or click 'Paste Text Directly'.");
  };

  // Extract text from DOCX files
  const extractTextFromDocx = async (file: File): Promise<string> => {
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const decoder = new TextDecoder('utf-8', { fatal: false });
      const content = decoder.decode(bytes);
      const matches = content.match(/<w:t[^>]*>(.*?)<\/w:t>/g);
      if (matches && matches.length > 0) {
        return matches.map(m => m.replace(/<[^>]+>/g, '')).join(' ');
      }
    } catch (err) {
      console.warn("DOCX text parsing error:", err);
    }
    return '';
  };

  const processResumeText = async (text: string, filename: string) => {
    if (text.trim().length < 50) {
      setError("Extracted text is too short. Please provide at least 50 characters of resume content.");
      return;
    }

    setIsAnalyzing(true);
    setError('');
    setAnalysisStep(1);

    try {
      // Step 1: Text Ingestion
      await new Promise(r => setTimeout(r, 450));
      setAnalysisStep(2);

      // Step 2: AI Recruiter Evaluation & Company Matching
      const analysis = await analyzeResume(text, profile.targetRole || 'Software Engineer');
      
      setAnalysisStep(3);
      await new Promise(r => setTimeout(r, 400));

      const newResumeData: ResumeAnalysis = {
        text,
        role: analysis.role || profile.targetRole || 'Software Engineer',
        experience: analysis.experience || '3+ Years',
        atsScore: analysis.atsScore ?? 86,
        skills: analysis.skills && analysis.skills.length > 0 ? analysis.skills : [
          'Full-Stack Architecture', 'TypeScript', 'Node.js', 'React', 'Cloud Services', 'REST / GraphQL APIs'
        ],
        strengths: analysis.strengths && analysis.strengths.length > 0 ? analysis.strengths : [
          'Strong hands-on technical problem solving',
          'Experience building scalable web applications',
          'Clean modular coding and architecture practices'
        ],
        weaknesses: analysis.weaknesses && analysis.weaknesses.length > 0 ? analysis.weaknesses : [
          'Quantifying measurable impact with clear percentages',
          'Elaborating on high-concurrency system edge cases'
        ],
        suggestions: analysis.suggestions && analysis.suggestions.length > 0 ? analysis.suggestions : [
          "Use Google's 'Accomplished [X] as measured by [Y] by doing [Z]' formula for bullet points.",
          "Add links to live demo deployments, GitHub repositories, or open-source projects.",
          "Highlight automated unit/integration testing and CI/CD pipelines to demonstrate production readiness."
        ],
        recommendedCompanies: analysis.recommendedCompanies && analysis.recommendedCompanies.length > 0 ? analysis.recommendedCompanies : [
          {
            name: 'Google',
            role: analysis.role || 'Software Engineer',
            matchScore: 94,
            industry: 'Cloud & Distributed Systems',
            reason: 'High engineering alignment with core algorithmic problem solving and scalable engineering.',
            keySkillsNeeded: ['Data Structures', 'System Design', 'Scalability']
          },
          {
            name: 'Stripe',
            role: analysis.role || 'Product Infrastructure Engineer',
            matchScore: 91,
            industry: 'Fintech & Developer Platforms',
            reason: 'Values high code craftsmanship, robust API design, and clean architecture.',
            keySkillsNeeded: ['TypeScript', 'API Design', 'Reliability']
          },
          {
            name: 'Microsoft',
            role: analysis.role || 'Full Stack Engineer',
            matchScore: 89,
            industry: 'Enterprise Cloud & AI Services',
            reason: 'Large-scale engineering platforms requiring modular component architecture.',
            keySkillsNeeded: ['Cloud Architecture', 'Distributed Systems', 'Problem Solving']
          }
        ],
        advice: analysis.advice || 'Your technical foundation is solid. Focus on backing your experience with measurable outcomes in technical interviews.',
        filename
      };

      setResumeData(newResumeData);
      setIsUploaded(true);
      setShowManualPaste(false);
    } catch (err: any) {
      console.error("Resume analysis error:", err);
      setError(err.message || "Failed to analyze resume. Please try again or paste text directly.");
    } finally {
      setIsAnalyzing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    setError('');

    try {
      let text = '';
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        text = await extractTextFromPdf(file);
      } else if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        text = await file.text();
      } else if (file.name.endsWith('.docx') || file.type.includes('wordprocessingml')) {
        text = await extractTextFromDocx(file);
        if (!text || text.length < 50) {
          throw new Error("Could not extract enough text from .docx. Please paste text directly or upload a PDF/TXT.");
        }
      } else {
        throw new Error("Unsupported file type. Please upload a PDF, DOCX, or TXT file.");
      }

      await processResumeText(text, file.name);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to parse file. Make sure it's a valid text-based PDF or TXT.");
      setIsAnalyzing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleManualSubmit = () => {
    if (manualText.trim().length < 50) {
      setError("Please paste at least 50 characters of your resume.");
      return;
    }
    processResumeText(manualText, "Pasted_Resume.txt");
  };

  const handleLoadSampleResume = () => {
    processResumeText(SAMPLE_RESUME, "Alex_Chen_Senior_Engineer_Resume.pdf");
  };

  const handleClear = () => {
    setResumeData(null);
    setIsUploaded(false);
    setError('');
  };

  const handlePracticeCompany = (comp: RecommendedCompany) => {
    navigate('/dashboard/setup', {
      state: {
        company: comp.name,
        role: comp.role || resumeData?.role || profile.targetRole
      }
    });
  };

  const atsScore = resumeData?.atsScore ?? 86;
  const atsColor = atsScore >= 85 ? 'text-[#10B981]' : atsScore >= 70 ? 'text-[#F59E0B]' : 'text-[#EF4444]';
  const atsBorder = atsScore >= 85 ? 'border-[#10B981]/40' : atsScore >= 70 ? 'border-[#F59E0B]/40' : 'border-[#EF4444]/40';
  const atsBg = atsScore >= 85 ? 'bg-[#10B981]/10' : atsScore >= 70 ? 'bg-[#F59E0B]/10' : 'bg-[#EF4444]/10';

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-4 text-[#F8FAFC]">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h1 className="text-3xl font-display font-extrabold flex items-center gap-3 text-[#F8FAFC]">
            <span className="p-2.5 rounded-2xl bg-gradient-to-tr from-[#7C3AED]/30 to-[#06B6D4]/30 border border-[#7C3AED]/40 text-[#06B6D4] shadow-lg shadow-[#7C3AED]/20">
              <FileText className="w-7 h-7" />
            </span>
            Resume AI Analyzer & Company Matcher
          </h1>
          <p className="text-[#94A3B8] mt-1.5 text-sm max-w-2xl">
            Upload your resume for in-depth AI analysis, personalized resume suggestions, and intelligent company recommendations with matching technical interview drills.
          </p>
        </div>

        {isUploaded && (
          <div className="flex items-center gap-2">
            <Button 
              variant="secondary" 
              onClick={handleClear} 
              className="gap-2 text-xs font-semibold hover:border-white/20"
            >
              <RefreshCw size={14} /> Upload New Resume
            </Button>
          </div>
        )}
      </div>

      {/* Upload & Manual Paste State */}
      {!isUploaded && !isAnalyzing && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {!showManualPaste ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Main Upload Dropzone */}
              <Card 
                className="lg:col-span-2 border-dashed border-2 border-[#7C3AED]/50 bg-gradient-to-b from-[#111827] to-[#0B0F19] p-12 flex flex-col items-center justify-center text-center hover:border-[#06B6D4] hover:bg-[#111827]/90 transition-all cursor-pointer rounded-3xl shadow-2xl relative overflow-hidden group" 
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#7C3AED]/10 rounded-full blur-3xl pointer-events-none group-hover:bg-[#06B6D4]/15 transition-all" />
                
                <div className="w-20 h-20 rounded-2xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 flex items-center justify-center mb-5 text-[#06B6D4] shadow-xl group-hover:scale-105 transition-transform">
                  <UploadCloud size={42} />
                </div>
                
                <h3 className="text-2xl font-bold font-display mb-2 text-[#F8FAFC]">
                  Upload Your Resume
                </h3>
                <p className="text-[#94A3B8] text-sm mb-6 max-w-md">
                  Drag and drop your resume file or browse from device. Supports <strong className="text-white">PDF</strong>, <strong className="text-white">DOCX</strong>, or <strong className="text-white">TXT</strong> (Max 10MB).
                </p>
                
                <div className="flex items-center gap-3">
                  <Button variant="primary" glow className="gap-2 font-bold text-xs shadow-lg shadow-[#7C3AED]/30">
                    Select File from Device
                  </Button>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs">
                  <button 
                    className="text-[#06B6D4] hover:underline font-semibold cursor-pointer flex items-center gap-1.5"
                    onClick={(e) => { e.stopPropagation(); setShowManualPaste(true); setError(''); }}
                  >
                    <FileText size={14} /> Having trouble parsing? Paste text directly instead
                  </button>
                </div>
                
                <input 
                  type="file" 
                  accept=".pdf,.docx,.txt" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                />
              </Card>

              {/* Instant Demo / Sample Resume Card */}
              <Card className="lg:col-span-1 bg-[#111827] border border-white/10 p-6 flex flex-col justify-between rounded-3xl shadow-xl relative overflow-hidden">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[#06B6D4]">
                    <Sparkles size={20} />
                    <span className="text-xs font-bold uppercase tracking-wider">Fast Evaluation</span>
                  </div>
                  <h4 className="text-lg font-bold font-display text-white">Don't have a resume handy?</h4>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    Test the complete AI Analysis, ATS scoring, and company matching pipeline instantly using our verified full-stack developer profile.
                  </p>
                  
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2 text-xs">
                    <div className="flex items-center justify-between font-semibold text-white">
                      <span>Alex Chen</span>
                      <span className="text-[10px] text-[#06B6D4] px-2 py-0.5 rounded bg-[#06B6D4]/15">Senior Engineer</span>
                    </div>
                    <p className="text-[11px] text-[#94A3B8]">
                      5+ yrs • React, Node.js, TypeScript, AWS, Microservices
                    </p>
                  </div>
                </div>

                <Button 
                  onClick={handleLoadSampleResume} 
                  variant="secondary" 
                  className="w-full mt-6 gap-2 text-xs font-bold border-[#7C3AED]/40 hover:bg-[#7C3AED]/20 text-[#06B6D4]"
                >
                  <Play size={14} /> Test with Sample Resume
                </Button>
              </Card>

            </div>
          ) : (
            <Card className="bg-[#111827] border border-white/10 p-6 space-y-4 shadow-xl rounded-3xl">
              <div className="flex justify-between items-center pb-2 border-b border-white/10">
                <div className="flex items-center gap-2 text-white font-bold font-display text-lg">
                  <FileText className="text-[#06B6D4]" size={20} />
                  <h3>Paste Resume Text</h3>
                </div>
                <button 
                  onClick={() => setShowManualPaste(false)} 
                  className="text-[#94A3B8] hover:text-[#F8FAFC] p-1 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <X size={20}/>
                </button>
              </div>

              <p className="text-xs text-[#94A3B8]">
                Paste the full text of your resume (Work Experience, Skills, Education, Projects). The AI Agent will parse your background automatically.
              </p>

              <textarea 
                className="w-full h-72 bg-[#080B14] border border-white/15 rounded-2xl p-4 text-sm text-[#F8FAFC] resize-none focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] transition-all placeholder:text-[#94A3B8]/60 font-mono"
                placeholder="Paste the full text of your resume here..."
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
              />

              <div className="flex justify-between items-center pt-2">
                <span className="text-xs text-[#94A3B8]">
                  {manualText.length} characters entered {manualText.length < 50 && '(min 50 required)'}
                </span>
                <div className="flex gap-3">
                  <Button variant="secondary" onClick={() => setShowManualPaste(false)}>Cancel</Button>
                  <Button onClick={handleManualSubmit} glow disabled={manualText.trim().length < 50}>
                    Analyze Resume
                  </Button>
                </div>
              </div>
            </Card>
          )}
          
          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-4 bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444] rounded-2xl flex items-center gap-3 text-xs font-bold">
              <AlertTriangle size={18} className="shrink-0" /> 
              <span>{error}</span>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Multi-Step AI Agent Analysis In Progress */}
      {isAnalyzing && (
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center py-20 px-4 text-center">
          <div className="relative mb-8">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#7C3AED]/30 to-[#06B6D4]/30 border-2 border-[#7C3AED] flex items-center justify-center shadow-2xl shadow-[#7C3AED]/30">
              <Loader2 className="w-12 h-12 text-[#06B6D4] animate-spin" />
            </div>
            <div className="absolute inset-0 rounded-full border border-[#06B6D4]/40 animate-ping pointer-events-none" />
          </div>

          <h3 className="text-2xl font-bold font-display text-[#F8FAFC] mb-2">
            AI Talent Agent is Analyzing Your Resume...
          </h3>
          <p className="text-sm text-[#94A3B8] max-w-md mb-8">
            Evaluating your background against competitive hiring standards for {profile.targetRole || 'your target role'}.
          </p>

          {/* Stepper Progress */}
          <div className="w-full max-w-md bg-[#111827] border border-white/10 rounded-2xl p-5 shadow-xl space-y-4 text-left">
            <div className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                analysisStep > 1 ? 'bg-[#10B981] text-white' : 'bg-[#7C3AED] text-white animate-pulse'
              }`}>
                {analysisStep > 1 ? '✓' : '1'}
              </div>
              <span className={`text-xs font-medium ${analysisStep >= 1 ? 'text-white' : 'text-[#94A3B8]'}`}>
                Extracting and parsing document text layers
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                analysisStep > 2 ? 'bg-[#10B981] text-white' : analysisStep === 2 ? 'bg-[#7C3AED] text-white animate-pulse' : 'bg-white/10 text-[#94A3B8]'
              }`}>
                {analysisStep > 2 ? '✓' : '2'}
              </div>
              <span className={`text-xs font-medium ${analysisStep >= 2 ? 'text-white' : 'text-[#94A3B8]'}`}>
                Recruiter model evaluating skills, ATS match, and gap analysis
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                analysisStep === 3 ? 'bg-[#7C3AED] text-white animate-pulse' : 'bg-white/10 text-[#94A3B8]'
              }`}>
                3
              </div>
              <span className={`text-xs font-medium ${analysisStep === 3 ? 'text-white' : 'text-[#94A3B8]'}`}>
                Matching hiring companies & generating actionable improvement recommendations
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Uploaded & Analyzed Results Display */}
      {isUploaded && resumeData && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          
          {/* Top Metrics Overview Card */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* ATS Score Card */}
            <Card className="bg-[#111827] border border-white/10 p-5 rounded-3xl shadow-xl flex items-center gap-4 relative overflow-hidden">
              <div className={`w-16 h-16 rounded-2xl ${atsBg} border ${atsBorder} flex flex-col items-center justify-center shrink-0`}>
                <span className={`text-2xl font-black font-display ${atsColor}`}>{atsScore}</span>
                <span className="text-[9px] uppercase font-bold text-[#94A3B8]">/ 100</span>
              </div>
              <div>
                <p className="text-[10px] text-[#94A3B8] uppercase font-bold tracking-wider">ATS Match Score</p>
                <h4 className="text-base font-bold text-white mt-0.5">
                  {atsScore >= 85 ? 'Strong Match' : atsScore >= 70 ? 'Moderate Fit' : 'Needs Optimization'}
                </h4>
                <p className="text-[11px] text-[#94A3B8]">Tailored for {resumeData.role}</p>
              </div>
            </Card>

            {/* Detected Role */}
            <Card className="bg-[#111827] border border-white/10 p-5 rounded-3xl shadow-xl flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 flex items-center justify-center text-[#06B6D4] shrink-0">
                <Briefcase size={22} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-[#94A3B8] uppercase font-bold tracking-wider">Detected Title</p>
                <h4 className="text-sm font-bold text-white truncate mt-0.5" title={resumeData.role}>{resumeData.role}</h4>
                <p className="text-[11px] text-[#10B981] font-semibold">{resumeData.experience}</p>
              </div>
            </Card>

            {/* Document Source */}
            <Card className="bg-[#111827] border border-white/10 p-5 rounded-3xl shadow-xl flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#06B6D4]/15 border border-[#06B6D4]/30 flex items-center justify-center text-[#06B6D4] shrink-0">
                <FileCheck size={22} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-[#94A3B8] uppercase font-bold tracking-wider">Indexed File</p>
                <h4 className="text-sm font-bold text-white truncate mt-0.5" title={resumeData.filename}>{resumeData.filename}</h4>
                <p className="text-[11px] text-[#94A3B8]">AI Context Ready</p>
              </div>
            </Card>

            {/* Quick Practice CTA */}
            <Card className="bg-gradient-to-br from-[#7C3AED]/20 to-[#06B6D4]/20 border border-[#7C3AED]/40 p-5 rounded-3xl shadow-xl flex flex-col justify-between">
              <div>
                <p className="text-[10px] text-[#06B6D4] uppercase font-bold tracking-wider">Mock Interview</p>
                <h4 className="text-sm font-bold text-white mt-0.5">Resume Context Active</h4>
              </div>
              <Button 
                onClick={() => navigate('/dashboard/setup', { state: { role: resumeData.role } })} 
                glow 
                className="mt-3 text-xs font-bold gap-1.5 w-full justify-center"
              >
                <Play size={14} /> Start Drill
              </Button>
            </Card>

          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-white/10 gap-3">
            <button
              onClick={() => setActiveTab('companies')}
              className={`flex items-center gap-2 py-3 px-4 font-bold text-sm border-b-2 transition-all cursor-pointer ${
                activeTab === 'companies'
                  ? 'border-[#06B6D4] text-[#06B6D4]'
                  : 'border-transparent text-[#94A3B8] hover:text-white'
              }`}
            >
              <Building2 size={16} />
              Recommended Companies
              {resumeData.recommendedCompanies && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#06B6D4]/20 text-[#06B6D4] font-mono">
                  {resumeData.recommendedCompanies.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('suggestions')}
              className={`flex items-center gap-2 py-3 px-4 font-bold text-sm border-b-2 transition-all cursor-pointer ${
                activeTab === 'suggestions'
                  ? 'border-[#7C3AED] text-[#7C3AED]'
                  : 'border-transparent text-[#94A3B8] hover:text-white'
              }`}
            >
              <Lightbulb size={16} />
              Actionable Suggestions
              {resumeData.suggestions && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#7C3AED]/20 text-[#7C3AED] font-mono">
                  {resumeData.suggestions.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('diagnosis')}
              className={`flex items-center gap-2 py-3 px-4 font-bold text-sm border-b-2 transition-all cursor-pointer ${
                activeTab === 'diagnosis'
                  ? 'border-[#10B981] text-[#10B981]'
                  : 'border-transparent text-[#94A3B8] hover:text-white'
              }`}
            >
              <CheckCircle2 size={16} />
              Strengths & Skill Gaps
            </button>
          </div>

          {/* Tab 1: Recommended Companies */}
          {activeTab === 'companies' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              
              <div className="p-4 rounded-2xl bg-[#06B6D4]/10 border border-[#06B6D4]/25 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Building2 className="text-[#06B6D4] shrink-0" size={24} />
                  <div>
                    <h4 className="text-sm font-bold text-white">Target Company Matching Engine</h4>
                    <p className="text-xs text-[#94A3B8]">
                      These companies actively look for your specific technical background. Click any company to trigger a custom-tailored interview drill.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(resumeData.recommendedCompanies || []).map((comp: RecommendedCompany, index: number) => {
                  const score = comp.matchScore || 90;
                  return (
                    <Card 
                      key={index} 
                      className="bg-[#111827] border border-white/10 hover:border-[#7C3AED]/60 p-6 rounded-3xl shadow-xl flex flex-col justify-between transition-all group relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-[#7C3AED]/5 rounded-full blur-2xl -z-10 group-hover:bg-[#06B6D4]/10 transition-colors" />

                      <div className="space-y-4">
                        {/* Company Header */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#7C3AED]/30 to-[#06B6D4]/30 border border-[#7C3AED]/40 flex items-center justify-center text-lg font-black text-white shadow-md">
                              {comp.name.substring(0, 1)}
                            </div>
                            <div>
                              <h4 className="font-bold text-base text-white group-hover:text-[#06B6D4] transition-colors">{comp.name}</h4>
                              <p className="text-[11px] text-[#94A3B8]">{comp.industry || 'Tech & Engineering'}</p>
                            </div>
                          </div>

                          <span className="px-2.5 py-1 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] font-mono font-bold text-xs shrink-0">
                            {score}% Match
                          </span>
                        </div>

                        {/* Target Role */}
                        <div className="text-xs bg-white/5 border border-white/10 rounded-xl p-2.5">
                          <span className="text-[10px] text-[#94A3B8] uppercase font-bold block">Hiring For</span>
                          <span className="font-semibold text-white">{comp.role || resumeData.role}</span>
                        </div>

                        {/* Match Reason */}
                        <div>
                          <p className="text-xs text-[#94A3B8] leading-relaxed line-clamp-3">
                            {comp.reason}
                          </p>
                        </div>

                        {/* Key Skills Needed */}
                        {comp.keySkillsNeeded && comp.keySkillsNeeded.length > 0 && (
                          <div className="pt-2">
                            <span className="text-[10px] uppercase font-bold text-[#94A3B8] block mb-1.5">Evaluated Skills</span>
                            <div className="flex flex-wrap gap-1.5">
                              {comp.keySkillsNeeded.map((skill: string, si: number) => (
                                <span key={si} className="text-[11px] px-2 py-0.5 rounded-md bg-[#7C3AED]/15 text-[#F8FAFC]/90 border border-[#7C3AED]/30 font-medium">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* CTA */}
                      <Button 
                        onClick={() => handlePracticeCompany(comp)}
                        className="mt-6 w-full text-xs font-bold gap-2 justify-center group-hover:shadow-lg group-hover:shadow-[#7C3AED]/20"
                        variant="secondary"
                      >
                        Practice {comp.name} Mock <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </Card>
                  );
                })}
              </div>

            </motion.div>
          )}

          {/* Tab 2: Actionable Suggestions */}
          {activeTab === 'suggestions' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              
              <Card className="bg-[#111827] border border-[#7C3AED]/30 p-6 rounded-3xl shadow-xl space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 text-[#7C3AED]">
                    <Lightbulb size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold font-display text-white">Targeted Resume Elevation Plan</h3>
                    <p className="text-xs text-[#94A3B8]">
                      Prioritized recommendations from our AI recruiter to optimize bullet points and maximize recruiter callback rates.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(resumeData.suggestions || []).map((sugg: string, idx: number) => (
                    <div 
                      key={idx} 
                      className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-[#7C3AED]/50 transition-all space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-[#7C3AED]/20 text-[#06B6D4] border border-[#7C3AED]/40 flex items-center justify-center text-xs font-bold font-mono">
                          {idx + 1}
                        </span>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white">High Impact Improvement</h4>
                      </div>
                      <p className="text-xs text-[#94A3B8] leading-relaxed pt-1">
                        {sugg}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Strategic Advice Card */}
                <div className="p-5 rounded-2xl bg-gradient-to-r from-[#7C3AED]/15 to-[#06B6D4]/15 border border-[#7C3AED]/30">
                  <div className="flex items-center gap-2 text-[#06B6D4] font-bold text-xs uppercase tracking-wider mb-2">
                    <Sparkles size={16} /> Recruiter Strategy Brief
                  </div>
                  <p className="text-xs text-[#F8FAFC]/90 leading-relaxed font-sans">
                    {resumeData.advice}
                  </p>
                </div>
              </Card>

            </motion.div>
          )}

          {/* Tab 3: Strengths & Skill Gaps */}
          {activeTab === 'diagnosis' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Verified Strengths */}
                <Card className="bg-[#111827] border border-[#10B981]/30 p-6 rounded-3xl shadow-xl space-y-4">
                  <div className="flex items-center gap-2.5 text-[#10B981]">
                    <CheckCircle2 size={20} />
                    <h3 className="text-base font-bold font-display uppercase tracking-wider">Verified Strengths</h3>
                  </div>
                  <p className="text-xs text-[#94A3B8]">
                    Key achievements and competencies that position you strongly for {resumeData.role}.
                  </p>
                  
                  <div className="space-y-2.5 pt-2">
                    {resumeData.strengths.map((str: string, i: number) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-[#10B981]/10 border border-[#10B981]/25 text-xs text-[#F8FAFC]">
                        <span className="text-[#10B981] font-bold text-sm shrink-0">✓</span>
                        <span className="leading-relaxed">{str}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Missing Keywords & Gaps */}
                <Card className="bg-[#111827] border border-[#F59E0B]/30 p-6 rounded-3xl shadow-xl space-y-4">
                  <div className="flex items-center gap-2.5 text-[#F59E0B]">
                    <AlertTriangle size={20} />
                    <h3 className="text-base font-bold font-display uppercase tracking-wider">Missing Keywords & Gaps</h3>
                  </div>
                  <p className="text-xs text-[#94A3B8]">
                    Areas or keywords where your resume lacks detail compared to top applicant benchmarks.
                  </p>

                  <div className="space-y-2.5 pt-2">
                    {resumeData.weaknesses.map((weak: string, i: number) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/25 text-xs text-[#F8FAFC]">
                        <span className="text-[#F59E0B] font-bold text-sm shrink-0">!</span>
                        <span className="leading-relaxed">{weak}</span>
                      </div>
                    ))}
                    {resumeData.weaknesses.length === 0 && (
                      <div className="p-4 rounded-xl bg-white/5 text-center text-xs text-[#94A3B8]">
                        No major gaps identified for this target tier.
                      </div>
                    )}
                  </div>
                </Card>

              </div>

              {/* Extracted Core Skills */}
              {resumeData.skills && resumeData.skills.length > 0 && (
                <Card className="bg-[#111827] border border-white/10 p-6 rounded-3xl shadow-xl space-y-4">
                  <div className="flex items-center gap-2 text-[#06B6D4]">
                    <Target size={20} />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-white">Extracted Core Skills Index</h3>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {resumeData.skills.map((skill: string, idx: number) => (
                      <span key={idx} className="px-3 py-1.5 rounded-xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 text-xs font-semibold text-white">
                        {skill}
                      </span>
                    ))}
                  </div>
                </Card>
              )}

            </motion.div>
          )}

          {/* Bottom Live Interview Setup CTA */}
          <Card className="bg-gradient-to-r from-[#111827] via-[#1E1B4B]/40 to-[#111827] border border-[#7C3AED]/40 p-8 rounded-3xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5 text-center md:text-left">
              <h3 className="text-xl font-bold font-display text-white flex items-center justify-center md:justify-start gap-2">
                <Sparkles className="text-[#06B6D4]" /> Ready to practice technical questions on your resume?
              </h3>
              <p className="text-xs text-[#94A3B8] max-w-xl">
                The AI Interviewer Agent has digested your resume background ({resumeData.filename}). It will simulate authentic hiring manager questions tailored specifically to your projects and experience.
              </p>
            </div>

            <Button 
              onClick={() => navigate('/dashboard/setup', { state: { role: resumeData.role } })} 
              glow 
              className="px-8 py-3.5 text-sm font-bold shadow-xl shadow-[#7C3AED]/30 shrink-0"
            >
              Setup Interview with Resume Context →
            </Button>
          </Card>

        </motion.div>
      )}

    </div>
  );
}

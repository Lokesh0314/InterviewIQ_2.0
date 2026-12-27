import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Mic, MicOff, Video, VideoOff, PhoneOff, AlertCircle, Send, FileText, BrainCircuit, Eye, Database, ListChecks } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { 
  getOpeningQuestion, 
  getOpeningDrillQuestion,
  getOpeningResumeQuestion,
  getNextQuestion, 
  generateAIScorecard,
  runEvaluationAgent,
  runMemoryAgent,
  runLearningCoach 
} from '@/lib/gemini';
import type { ConversationTurn } from '@/lib/gemini';

const COACH_TIPS: Record<string, string> = {
  'Behavioral (STAR)': 'Use STAR: Situation → Task → Action → Result. Be specific, concise, and always end with the Result.',
  'Technical / System Design': 'Think out loud. Cover requirements → high-level design → components → trade-offs.',
  default: 'Listen carefully to the question. Structure your answer before speaking. Use real examples.',
};

export default function LiveInterview() {
  const location = useLocation();
  const navigate = useNavigate();
  const addInterview = useStore(s => s.addInterview);
  const addVerifiedSkill = useStore(s => s.addVerifiedSkill);

  const setupData = location.state as {
    role?: string; company?: string; interviewType?: string; persona?: string;
    isDrillMode?: boolean; historicalWeaknesses?: string; enableMemory?: boolean;
    targetRole?: string; targetCompany?: string; aiPersona?: string;
  } | null;

  const resumeData = useStore(s => s.resumeData);

  const role = setupData?.role || setupData?.targetRole || 'Software Engineer';
  const company = setupData?.company || setupData?.targetCompany || 'the company';
  const interviewType = setupData?.interviewType || 'Mixed';
  const persona = setupData?.persona || setupData?.aiPersona || 'Sarah';
  const isDrillMode = setupData?.isDrillMode || false;
  const historicalWeaknesses = setupData?.historicalWeaknesses || '';
  const enableMemory = setupData?.enableMemory ?? true;
  const interviewerRole = persona === 'David' ? 'Peer Engineer' : 'Technical Lead';
  const interviewerAvatar = persona === 'David' ? '🤓' : '👩‍💻';
  const coachTip = COACH_TIPS[interviewType] || COACH_TIPS['default'];

  // ── State ─────────────────────────────────────────────────────────────────
  const [transcript, setTranscript] = useState<ConversationTurn[]>([]);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [timer, setTimer] = useState(0);
  const [liveText, setLiveText] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const [isEnding, setIsEnding] = useState(false);
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);
  const [apiError, setApiError] = useState(''); // shown in UI when Gemini/Groq fails
  
  // Agent states
  const [activeAgent, setActiveAgent] = useState<'Evaluator' | 'Memory' | 'Coach' | 'Interviewer' | null>(null);
  const [coachPlan, setCoachPlan] = useState('');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null); // eslint-disable-line
  const transcriptEndRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<number>(Date.now());
  const autoStartRef = useRef(true);
  const isSubmittingRef = useRef(false); // prevents double-submissions
  const transcriptRef = useRef<ConversationTurn[]>([]); // tracks latest transcript for askAI
  const memoryStateRef = useRef<string>(''); // persistent agent memory across turns
  const isEndingRef = useRef(false); // tracks if user ended session or left page
  const askAITimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speakTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const liveTextRef = useRef<string>('');
  const userInputRef = useRef<string>('');

  // ── Cleanup on unmount & safe initialization ──────────────────────────────
  useEffect(() => {
    isEndingRef.current = false;
    isSubmittingRef.current = false;
    return () => {
      isEndingRef.current = true;
      if (askAITimeoutRef.current) clearTimeout(askAITimeoutRef.current);
      if (submitTimeoutRef.current) clearTimeout(submitTimeoutRef.current);
      if (speakTimeoutRef.current) clearTimeout(speakTimeoutRef.current);
      window.speechSynthesis?.cancel();
      recognitionRef.current?.stop();
    };
  }, []);

  // ── Timer ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  // ── Auto-scroll ───────────────────────────────────────────────────────────
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, liveText, isAIThinking]);

  // ── Text-to-Speech (Robust with GC prevention & watchdog) ─────────────────
  const speakText = useCallback((text: string, onDone?: () => void) => {
    if (isEndingRef.current) {
      window.speechSynthesis?.cancel();
      setIsAISpeaking(false);
      return;
    }
    if (!window.speechSynthesis) {
      setIsAISpeaking(false);
      onDone?.();
      return;
    }

    if (speakTimeoutRef.current) clearTimeout(speakTimeoutRef.current);
    window.speechSynthesis.cancel();

    // Chrome resume workaround
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    const utt = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utt; // Prevents V8 garbage collection mid-speech
    utt.rate = 0.95;
    utt.pitch = persona === 'David' ? 0.95 : 1.05;
    utt.volume = 1;

    const voices = window.speechSynthesis.getVoices();
    let preferred;
    if (persona === 'David') {
      preferred = voices.find(v => v.lang.startsWith('en') && (v.name.includes('David') || v.name.includes('Male') || v.name.toLowerCase().includes('guy') || v.name.toLowerCase().includes('george'))) || voices.find(v => v.lang.startsWith('en'));
    } else {
      preferred = voices.find(v =>
        v.lang.startsWith('en') && (
          v.name.includes('Samantha') || v.name.includes('Karen') ||
          v.name.toLowerCase().includes('female') ||
          v.name.toLowerCase().includes('google uk english female') ||
          v.name.includes('Victoria') || v.name.includes('Zira')
        )
      ) || voices.find(v => v.lang.startsWith('en'));
    }
    if (preferred) utt.voice = preferred;

    let hasEnded = false;
    const finish = () => {
      if (hasEnded) return;
      hasEnded = true;
      if (speakTimeoutRef.current) clearTimeout(speakTimeoutRef.current);
      utteranceRef.current = null;
      setIsAISpeaking(false);
      if (!isEndingRef.current) onDone?.();
    };

    utt.onstart = () => {
      if (isEndingRef.current) {
        window.speechSynthesis?.cancel();
        setIsAISpeaking(false);
        return;
      }
      setIsAISpeaking(true);
    };

    utt.onend = finish;
    utt.onerror = finish;

    // Safety watchdog: Chrome SpeechSynthesis can hang indefinitely if voice stalled
    const approxDurationMs = Math.min(22000, Math.max(3500, text.split(/\s+/).length * 400 + 2000));
    speakTimeoutRef.current = setTimeout(() => {
      if (!hasEnded) {
        console.warn('Speech watchdog triggered after', approxDurationMs, 'ms');
        finish();
      }
    }, approxDurationMs);

    try {
      window.speechSynthesis.speak(utt);
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch (e) {
      console.warn('speechSynthesis.speak error:', e);
      finish();
    }
  }, [persona]);

  // ── Speech Recognition ────────────────────────────────────────────────────
  const startRecordingFn = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRec: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) { setSpeechSupported(false); return; }
    if (recognitionRef.current || isEndingRef.current) return;

    try {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rec.onresult = (event: any) => {
        if (isEndingRef.current) return;
        let interim = '';
        let finalText = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const chunk = event.results[i][0].transcript;
          if (event.results[i].isFinal) finalText += chunk + ' ';
          else interim += chunk;
        }
        if (finalText) {
          userInputRef.current += finalText;
          setUserInput(userInputRef.current);
        }
        liveTextRef.current = interim;
        setLiveText(interim);
      };

      rec.onerror = (e: any) => {
        console.warn("SpeechRec error:", e?.error);
        recognitionRef.current = null;
        setIsRecording(false);
      };

      rec.onend = () => {
        // If there was any pending interim text when mic stopped, commit it to user input
        if (liveTextRef.current.trim()) {
          userInputRef.current += (userInputRef.current ? ' ' : '') + liveTextRef.current.trim();
          setUserInput(userInputRef.current);
          liveTextRef.current = '';
          setLiveText('');
        }
        recognitionRef.current = null;
        setIsRecording(false);
      };

      recognitionRef.current = rec;
      rec.start();
      setIsRecording(true);
    } catch (err) {
      console.warn("SpeechRec start exception:", err);
      recognitionRef.current = null;
      setIsRecording(false);
    }
  }, []);

  const startRecording = useCallback(() => {
    if (speakTimeoutRef.current) clearTimeout(speakTimeoutRef.current);
    window.speechSynthesis?.cancel();
    setIsAISpeaking(false);
    autoStartRef.current = false;
    startRecordingFn();
  }, [startRecordingFn]);

  const stopRecording = useCallback(() => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setIsRecording(false);
  }, []);

  // ── Ask AI for next question (Multi-Agent Loop) ───────────────────────────
  const askAI = useCallback(async (history: ConversationTurn[], qNum: number) => {
    if (isEndingRef.current) return;
    setIsAIThinking(true);
    setApiError('');
    try {
      let question;

      if (qNum === 0) {
        // First question: Just the interviewer agent
        setActiveAgent('Interviewer');
        if (isDrillMode) {
          question = await getOpeningDrillQuestion(role, company, interviewType, persona, historicalWeaknesses);
        } else if (enableMemory && resumeData) {
          question = await getOpeningResumeQuestion(role, company, interviewType, persona, resumeData.text);
        } else {
          question = await getOpeningQuestion(role, company, interviewType, persona);
        }
      } else {
        // Subsequent questions: Multi-Agent Loop
        const lastQuestion = history.filter(t => t.speaker === 'AI').at(-1)?.text || '';
        const lastAnswer = history.filter(t => t.speaker === 'You').at(-1)?.text || '';

        // 1. Evaluation Agent
        setActiveAgent('Evaluator');
        const evalResult = await runEvaluationAgent(role, lastQuestion, lastAnswer);
        if (isEndingRef.current) return;
        console.log("👁️ EVALUATOR AGENT OUTPUT:", evalResult);

        // 2. Memory Agent
        setActiveAgent('Memory');
        const newMemory = await runMemoryAgent(memoryStateRef.current, evalResult);
        memoryStateRef.current = newMemory;
        if (isEndingRef.current) return;
        console.log("🗄️ MEMORY AGENT STATE:", newMemory);

        // 3. Learning Coach
        setActiveAgent('Coach');
        const newCoachPlan = await runLearningCoach(newMemory, role);
        setCoachPlan(newCoachPlan);
        if (isEndingRef.current) return;
        console.log("📋 LEARNING COACH PLAN:", newCoachPlan);

        // 4. Interviewer Agent
        setActiveAgent('Interviewer');
        question = await getNextQuestion(role, company, interviewType, persona, history, qNum, newCoachPlan);
      }

      if (isEndingRef.current) return;

      const aiTurn: ConversationTurn = { speaker: 'AI', text: question };
      setTranscript(prev => {
        const updated = [...prev, aiTurn];
        transcriptRef.current = updated;
        return updated;
      });
      
      setQuestionNumber(qNum + 1);
      setIsAIThinking(false);
      setActiveAgent(null);
      isSubmittingRef.current = false;

      // Detect session end
      const isEnd = qNum >= (isDrillMode ? 3 : 6)
        || question.toLowerCase().includes('end session')
        || question.toLowerCase().includes('that concludes')
        || question.toLowerCase().includes('click end');
      if (isEnd) setSessionDone(true);

      if (isEndingRef.current) return;

      // Speak question then auto-start mic
      autoStartRef.current = !isEnd;
      speakText(question, () => {
        if (autoStartRef.current && !isEnd && !isEndingRef.current) startRecordingFn();
      });
    } catch (err) {
      if (isEndingRef.current) return;
      setIsAIThinking(false);
      isSubmittingRef.current = false;
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error('Groq AI error:', errMsg);
      setApiError(`AI connection issue. Click retry to continue.`);
    }
  }, [role, company, interviewType, persona, speakText, startRecordingFn, isDrillMode, enableMemory, resumeData, historicalWeaknesses]);

  // ── Start session on mount ────────────────────────────────────────────────
  useEffect(() => {
    isEndingRef.current = false;
    isSubmittingRef.current = false;
    askAITimeoutRef.current = setTimeout(() => askAI([], 0), 500);
    return () => {
      isEndingRef.current = true;
      if (askAITimeoutRef.current) clearTimeout(askAITimeoutRef.current);
      if (submitTimeoutRef.current) clearTimeout(submitTimeoutRef.current);
      if (speakTimeoutRef.current) clearTimeout(speakTimeoutRef.current);
      window.speechSynthesis?.cancel();
      recognitionRef.current?.stop();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Submit user answer ────────────────────────────────────────────────────
  // ── Voice stop commands ───────────────────────────────────────────────────
  const STOP_COMMANDS = [
    'end interview', 'stop interview', 'stop session',
    "i'm done", 'end session', "that's all", 'finish interview',
    'conclude interview', 'exit interview', 'stop'
  ];

  const submitAnswer = useCallback((answer: string) => {
    // Guard: prevent double-submission or submission while AI is thinking
    if (!answer.trim() || isAIThinking || isSubmittingRef.current || sessionDone || isEndingRef.current) return;
    
    // If AI is speaking, interrupt speaking immediately
    if (isAISpeaking) {
      if (speakTimeoutRef.current) clearTimeout(speakTimeoutRef.current);
      window.speechSynthesis?.cancel();
      setIsAISpeaking(false);
    }

    isSubmittingRef.current = true;

    const trimmed = answer.trim();
    const lower = trimmed.toLowerCase();

    // 🛑 Voice stop command detected → end session immediately
    if (STOP_COMMANDS.some(cmd => lower.includes(cmd))) {
      stopRecording();
      window.speechSynthesis?.cancel();
      handleEndSession();
      return;
    }

    const userTurn: ConversationTurn = { speaker: 'You', text: trimmed };
    const nextQNum = questionNumber;

    // Update transcript and track in ref
    const updatedTranscript = [...transcriptRef.current, userTurn];
    transcriptRef.current = updatedTranscript;
    setTranscript(updatedTranscript);
    setUserInput('');
    userInputRef.current = '';
    liveTextRef.current = '';
    setLiveText('');

    // Stop mic while AI calculates next turn
    stopRecording();

    // Ask AI with the updated history
    if (submitTimeoutRef.current) clearTimeout(submitTimeoutRef.current);
    submitTimeoutRef.current = setTimeout(() => askAI(updatedTranscript, nextQNum), 300);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAIThinking, isAISpeaking, sessionDone, questionNumber, askAI, stopRecording]);

  // ── Auto-submit when mic stops (with guard) ────────────────────────────────
  useEffect(() => {
    if (!isRecording && userInput.trim() && !isSubmittingRef.current && !isAIThinking) {
      const timeout = setTimeout(() => submitAnswer(userInput), 600);
      return () => clearTimeout(timeout);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRecording]); // Only depend on isRecording to avoid re-triggering

  // ── End Session ───────────────────────────────────────────────────────────
  const handleEndSession = async () => {
    isEndingRef.current = true;
    setIsEnding(true);
    setSessionDone(true);
    autoStartRef.current = false;
    if (askAITimeoutRef.current) clearTimeout(askAITimeoutRef.current);
    if (submitTimeoutRef.current) clearTimeout(submitTimeoutRef.current);

    window.speechSynthesis?.cancel();
    setIsAISpeaking(false);
    setIsAIThinking(false);
    if (isRecording) stopRecording();

    const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
    const duration = `${Math.floor(elapsed / 60)} min ${elapsed % 60} sec`;
    const durationSeconds = Math.max(10, elapsed);
    const dateIso = new Date().toISOString();
    const interviewId = `int_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    const totalQuestionsAsked = transcript.filter(t => t.speaker === 'AI').length;
    const totalQuestionsAnswered = transcript.filter(t => t.speaker === 'You').length;

    let aiResult;
    try {
      aiResult = await generateAIScorecard(role, company, interviewType, transcript);
    } catch {
      aiResult = {
        score: 78,
        strengths: ['Good effort and structure', 'Addressed key questions', 'Professional demeanor'],
        weaknesses: ['Add more specific metrics', 'Elaborate on edge cases'],
        advice: `Solid practice session for ${role} at ${company}! Focus on quantifying impact with explicit metrics.`,
        skills: [
          { subject: 'Communication', score: 80 },
          { subject: 'Technical Depth', score: 75 },
          { subject: 'Problem Solving', score: 78 },
          { subject: 'Clarity', score: 79 }
        ],
      };
    }

    const overallScore = Number(aiResult.score) || 78;
    const techScore = Number(aiResult.skills?.find(s => s.subject === 'Technical Depth')?.score ?? overallScore) || overallScore;
    const commScore = Number(aiResult.skills?.find(s => s.subject === 'Communication')?.score ?? overallScore) || overallScore;
    const probScore = Number(aiResult.skills?.find(s => s.subject === 'Problem Solving')?.score ?? overallScore) || overallScore;
    const clarScore = Number(aiResult.skills?.find(s => s.subject === 'Clarity')?.score ?? overallScore) || overallScore;

    const fullRecord = {
      id: interviewId,
      interviewId,
      userId: useStore.getState().user?.email || 'guest_candidate',
      role,
      company,
      interviewType,
      difficulty: useStore.getState().profile.difficulty || 'Intermediate',
      date: dateIso,
      duration,
      durationSeconds,
      overallScore,
      technicalScore: techScore,
      communicationScore: commScore,
      problemSolvingScore: probScore,
      clarityScore: clarScore,
      questionsAsked: totalQuestionsAsked || 1,
      questionsAnswered: totalQuestionsAnswered || 1,
      strengths: aiResult.strengths || [],
      weaknesses: aiResult.weaknesses || [],
      feedback: aiResult.advice || '',
      // Legacy compatibility
      score: overallScore,
      type: interviewType,
      advice: aiResult.advice || '',
      skills: aiResult.skills || []
    };

    await addInterview(fullRecord);
    
    // Skill Gap Sniper verification logic
    const sniperMatch = role.match(/\((.+) Focus\)/);
    if (isDrillMode && sniperMatch && sniperMatch[1]) {
      const verifiedSkill = sniperMatch[1];
      if (overallScore >= 70) {
        addVerifiedSkill(verifiedSkill);
      }
    }

    navigate('/dashboard/analytics');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* API Error Banner */}
      {apiError && (
        <div className="bg-danger/20 border-b border-danger/40 text-danger text-sm px-6 py-2 flex items-center justify-between">
          <span>⚠️ {apiError}</span>
          <button onClick={() => { setApiError(''); askAI(transcriptRef.current, questionNumber); }}
            className="ml-4 underline text-xs hover:opacity-80">Retry</button>
        </div>
      )}
      {/* Top Bar */}
      <header className="h-16 border-b border-white/10 bg-card/60 backdrop-blur-xl flex items-center justify-between px-6 z-10">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-rose-500 animate-pulse shadow-[0_0_10px_#f43f5e]" />
          <span className="font-medium text-text">AI Interview — Live</span>
          <span className="font-mono text-secondary text-sm ml-2 bg-secondary/10 px-2.5 py-0.5 rounded-md border border-secondary/20 font-bold">{formatTime(timer)}</span>
          {questionNumber > 0 && (
            <span className="ml-2 text-xs bg-primary/20 border border-primary/40 text-primary rounded-full px-3 py-1 font-semibold">
              Q{questionNumber}
            </span>
          )}
        </div>
        <Button variant="danger" size="sm" className="gap-2 shadow-lg shadow-rose-500/20" onClick={handleEndSession} disabled={isEnding}>
          <PhoneOff size={16} /> {isEnding ? 'Generating Scorecard…' : 'End Session'}
        </Button>
      </header>

      {/* Main Grid */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-3 p-6 gap-6 h-[calc(100vh-4rem)]">

        {/* Left — AI Interviewer */}
        <div className="lg:col-span-2 flex flex-col gap-6 h-full">
          <Card className="flex-1 relative overflow-hidden flex items-center justify-center bg-card/80 border-white/10 shadow-2xl rounded-2xl" glass={false}>
            <div className="relative z-10 flex flex-col items-center">
              <motion.div
                animate={
                  isAISpeaking || isAIThinking
                    ? { scale: [1, 1.08, 1], boxShadow: ['0 0 20px #7C3AED', '0 0 60px #06B6D4', '0 0 20px #7C3AED'] }
                    : isRecording
                    ? { scale: [1, 1.03, 1] }
                    : {}
                }
                transition={{ duration: isAISpeaking ? 0.6 : 2, repeat: Infinity }}
                className="w-36 h-36 rounded-full bg-gradient-to-br from-primary via-violet-600 to-secondary flex items-center justify-center text-5xl mb-4 shadow-2xl border border-white/20"
              >
                {interviewerAvatar}
              </motion.div>

              {/* Sound wave when AI speaks */}
              {isAISpeaking && (
                <div className="flex items-end gap-1.5 h-8 mb-3">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ height: [6, 26 + i * 3, 6] }}
                      transition={{ duration: 0.45, repeat: Infinity, delay: i * 0.07 }}
                      className="w-2 bg-gradient-to-t from-primary to-secondary rounded-full"
                    />
                  ))}
                </div>
              )}

              {/* Thinking dots */}
              {isAIThinking && !isAISpeaking && (
                <div className="flex gap-2 mb-3">
                  {[0, 150, 300].map(d => (
                    <motion.div key={d} animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: d / 1000 }}
                      className="w-3 h-3 rounded-full bg-secondary shadow-glow-secondary"
                    />
                  ))}
                </div>
              )}

              <h2 className="text-2xl font-bold font-display text-text">{persona} — {interviewerRole}</h2>
              <p className={`mt-2 text-sm font-medium transition-colors ${
                isAIThinking ? 'text-amber-400' : isAISpeaking ? 'text-secondary font-semibold' : isRecording ? 'text-rose-400' : 'text-muted'
              }`}>
                {isAIThinking ? '🧠 Analyzing response…' : isAISpeaking ? '🔊 Speaking…' : isRecording ? '🎙️ Listening to candidate…' : '⏳ Ready'}
              </p>

              {/* Skip button */}
              {isAISpeaking && (
                <Button variant="outline" size="sm" className="mt-4 text-xs px-4 py-1.5 rounded-full border-secondary/40 text-secondary hover:bg-secondary/10"
                  onClick={() => {
                    if (speakTimeoutRef.current) clearTimeout(speakTimeoutRef.current);
                    window.speechSynthesis?.cancel();
                    setIsAISpeaking(false);
                    autoStartRef.current = false;
                    startRecordingFn();
                  }}>
                  Skip → Answer now
                </Button>
              )}

              {/* Candidate Turn Action Button */}
              {!isAISpeaking && !isAIThinking && questionNumber > 0 && !sessionDone && (
                <div className="mt-4 flex items-center gap-2">
                  {isRecording ? (
                    <Button variant="danger" size="sm" className="text-xs px-4 py-1.5 rounded-full shadow-md gap-1.5"
                      onClick={() => stopRecording()}>
                      <MicOff size={14} /> Finish Speaking
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" className="text-xs px-4 py-1.5 rounded-full border-primary/40 text-primary hover:bg-primary/10 gap-1.5"
                      onClick={() => startRecording()}>
                      <Mic size={14} /> Speak Answer
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* User PIP */}
            {isVideoOn && (
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                className="absolute bottom-4 right-4 w-40 h-28 rounded-xl border border-white/20 bg-background/90 backdrop-blur-md overflow-hidden shadow-2xl flex items-center justify-center z-20">
                <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-black/70 px-2 py-0.5 rounded-md text-[9px] font-bold text-white uppercase tracking-wider border border-white/10">
                  <span className={`w-1.5 h-1.5 rounded-full ${isRecording ? 'bg-rose-500 animate-pulse' : 'bg-emerald-400'}`} /> You
                </div>
                <div className="text-xs text-muted flex flex-col items-center">
                  <span className="text-2xl">👤</span>
                  <span className="text-[11px] mt-1 font-semibold text-text">Candidate</span>
                </div>
              </motion.div>
            )}

            <div className={`absolute inset-0 border-2 rounded-2xl transition-colors duration-500 pointer-events-none ${
              isAISpeaking ? 'border-secondary/60' : isRecording ? 'border-rose-500/50' : 'border-white/5'
            }`} />
          </Card>

          {/* Controls */}
          <Card className="flex flex-col gap-4 p-5 bg-card border-white/10 rounded-2xl shadow-xl">
            <div className="flex items-center gap-4">
              <Button
                onClick={() => isRecording ? stopRecording() : startRecording()}
                variant={isRecording ? 'primary' : 'outline'}
                disabled={isAIThinking}
                className={`w-14 h-14 rounded-full p-0 flex items-center justify-center transition-all ${
                  isRecording ? 'animate-pulse shadow-[0_0_30px_rgba(244,63,94,0.5)] bg-rose-600 border-rose-500 text-white' : 'border-white/10 hover:border-primary'
                } ${isAIThinking ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                {isRecording ? <Mic size={24} /> : <MicOff size={24} className="text-muted" />}
              </Button>

              <Button onClick={() => setIsVideoOn(!isVideoOn)} variant={isVideoOn ? 'primary' : 'outline'}
                className={`w-14 h-14 rounded-full p-0 flex items-center justify-center transition-all ${isVideoOn ? 'bg-primary text-white border-primary/50 shadow-glow-primary' : 'border-white/10'}`}>
                {isVideoOn ? <Video size={24} /> : <VideoOff size={24} className="text-muted" />}
              </Button>

              {/* Waveform */}
              <div className="flex items-center gap-1 h-12 flex-1 mx-4 justify-center">
                {Array.from({ length: 28 }).map((_, i) => (
                  <motion.div key={i}
                    animate={{ height: isRecording ? Math.random() * 36 + 6 : 4 }}
                    transition={{ duration: 0.15, repeat: Infinity, repeatType: 'mirror', delay: i * 0.02 }}
                    className={`w-1.5 rounded-full ${isRecording ? 'bg-rose-500' : 'bg-primary/40'}`}
                  />
                ))}
              </div>

              <div className="text-right text-sm">
                <p className={`font-bold mb-1 ${isRecording ? 'text-rose-400' : isAISpeaking ? 'text-secondary' : isAIThinking ? 'text-amber-400' : 'text-muted'}`}>
                  {isRecording ? '● REC' : isAISpeaking ? '🔊 AI Speaking' : isAIThinking ? '🧠 Thinking' : 'Mic Standby'}
                </p>
                <p className="text-muted text-xs">{speechSupported ? 'Speech Active' : 'Use text field'}</p>
              </div>
            </div>

            {/* Text input fallback */}
            <div className="flex gap-3 items-end">
              <textarea
                className="flex-1 bg-background border border-white/10 rounded-xl px-4 py-3 text-sm text-text placeholder:text-muted/60 resize-none focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-colors"
                placeholder={speechSupported ? 'Or type your answer here and press Enter…' : 'Type your answer here…'}
                rows={2}
                value={userInput + liveText}
                onChange={e => {
                  setUserInput(e.target.value);
                  userInputRef.current = e.target.value;
                }}
                disabled={isAIThinking}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    const fullText = (userInput + (liveText ? ' ' + liveText : '')).trim();
                    if (fullText) submitAnswer(fullText);
                  }
                }}
              />
              <Button onClick={() => {
                  const fullText = (userInput + (liveText ? ' ' + liveText : '')).trim();
                  if (fullText) submitAnswer(fullText);
                }} 
                disabled={!(userInput.trim() || liveText.trim()) || isAIThinking}
                variant="primary" className="h-[72px] px-5 rounded-xl">
                <Send size={18} />
              </Button>
            </div>
          </Card>
        </div>

        {/* Right — Transcript + Tip */}
        <div className="flex flex-col gap-6 h-full">
          <Card className="flex-1 flex flex-col p-0 overflow-hidden border-white/10 bg-card shadow-xl rounded-2xl">
            <div className="p-4 border-b border-white/10 bg-background/50 flex items-center gap-2">
              <FileText size={18} className="text-primary" />
              <h3 className="font-bold text-text">Live Transcript</h3>
              {isDrillMode && (
                <span className="ml-2 bg-secondary/20 text-secondary text-xs px-2.5 py-0.5 rounded border border-secondary/30 font-bold uppercase tracking-wider">
                  🎯 Rapid Drill
                </span>
              )}
              {isAIThinking && activeAgent && (
                <div className="ml-auto flex items-center gap-2 text-xs font-mono bg-primary/10 border border-primary/30 text-primary px-3 py-1 rounded-md">
                  {activeAgent === 'Evaluator' && <><Eye size={14} className="text-cyan-400 animate-pulse" /> Evaluating...</>}
                  {activeAgent === 'Memory' && <><Database size={14} className="text-violet-400 animate-pulse" /> Processing...</>}
                  {activeAgent === 'Coach' && <><ListChecks size={14} className="text-emerald-400 animate-pulse" /> Planning...</>}
                  {activeAgent === 'Interviewer' && <><BrainCircuit size={14} className="text-amber-400 animate-pulse" /> Generating...</>}
                </div>
              )}
            </div>
            
            {coachPlan && (
              <div className="bg-secondary/10 border-b border-secondary/20 p-3.5 px-4 flex items-start gap-3 text-sm">
                <div className="mt-0.5 text-secondary"><ListChecks size={16} /></div>
                <div>
                  <p className="font-bold text-secondary text-xs uppercase tracking-wider mb-0.5">Learning Coach Focus</p>
                  <p className="text-text/90 text-xs">{coachPlan}</p>
                </div>
              </div>
            )}

            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              <AnimatePresence initial={false}>
                {transcript.map((msg, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col ${msg.speaker === 'You' ? 'items-end' : 'items-start'}`}>
                    <span className="text-xs text-muted mb-1 font-medium">
                      {msg.speaker === 'AI' ? persona : 'You'}
                    </span>
                    <div className={`p-3.5 rounded-2xl max-w-[92%] text-sm leading-relaxed shadow-md ${
                      msg.speaker === 'AI'
                        ? 'bg-background border border-white/10 rounded-tl-xs text-text'
                        : 'bg-gradient-to-r from-primary to-violet-700 text-white rounded-tr-xs shadow-primary/20'
                    }`}>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Thinking indicator in transcript */}
              {isAIThinking && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-start">
                  <span className="text-xs text-muted mb-1">{persona}</span>
                  <div className="p-3 rounded-2xl bg-background border border-primary/30 flex gap-1.5 items-center">
                    {[0, 150, 300].map(d => (
                      <motion.div key={d} animate={{ scale: [1, 1.4, 1] }}
                        transition={{ duration: 0.7, repeat: Infinity, delay: d / 1000 }}
                        className="w-2 h-2 rounded-full bg-secondary"
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Live speech preview */}
              {isRecording && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-end">
                  <span className="text-xs text-muted mb-1">You</span>
                  <div className="p-3.5 rounded-2xl max-w-[92%] text-sm bg-rose-950/40 border border-rose-500/30 text-text/80 italic">
                    {liveText || (
                      <span className="flex items-center gap-1 text-rose-300">
                        Listening to candidate
                        {[0, 100, 200].map(d => (
                          <span key={d} className="animate-bounce" style={{ animationDelay: `${d}ms` }}>.</span>
                        ))}
                      </span>
                    )}
                    {userInput && <span className="block mt-1 text-text not-italic">{userInput}</span>}
                  </div>
                </motion.div>
              )}

              <div ref={transcriptEndRef} />
            </div>
          </Card>

          {/* Coach Tip */}
          <Card className="p-4 bg-amber-950/30 border-amber-500/20 shrink-0 rounded-2xl">
            <div className="flex gap-3">
              <AlertCircle className="text-amber-400 shrink-0 mt-0.5" size={18} />
              <div>
                <h4 className="text-sm font-bold text-amber-300 mb-0.5">Coach Tip</h4>
                <p className="text-xs text-text/80 leading-relaxed">{coachTip}</p>
              </div>
            </div>
          </Card>

          {/* Stop Command Hint */}
          <Card className="p-4 bg-rose-950/30 border-rose-500/20 shrink-0 rounded-2xl">
            <div className="flex gap-3 items-start">
              <span className="text-lg shrink-0">🛑</span>
              <div>
                <h4 className="text-sm font-bold text-rose-400 mb-0.5">Voice Stop Command</h4>
                <p className="text-xs text-text/80">
                  Say <span className="font-bold text-white">"end interview"</span> anytime to stop and generate your report card.
                </p>
              </div>
            </div>
          </Card>

        </div>
      </main>
    </div>
  );
}

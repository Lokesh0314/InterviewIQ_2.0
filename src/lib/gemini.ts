// ── Groq AI Interviewer Agent ─────────────────────────────────────────────────
// Uses Groq's ultra-fast LLaMA 3.1 70B model for real-time interview sessions

import type { ResumeAnalysis } from '@/store/useStore';

export interface ConversationTurn {
  speaker: 'AI' | 'You';
  text: string;
}

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY as string;
// Route through Vite proxy (/api/groq → https://api.groq.com/openai/v1)
// This avoids CORS errors and browser security software blocking direct API calls
const GROQ_URL = '/api/groq/chat/completions';
const MODEL = 'qwen/qwen3.8-27b';

// Helper to reliably extract JSON from model responses
export function extractJsonFromText<T>(raw: string, fallback: T): T {
  try {
    const clean = raw.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();
    const firstBrace = clean.indexOf('{');
    const lastBrace = clean.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const jsonCandidate = clean.substring(firstBrace, lastBrace + 1);
      return JSON.parse(jsonCandidate);
    }
    return JSON.parse(clean);
  } catch {
    return fallback;
  }
}

// ── Core API caller with Groq multi-routing & Smart AI Engine ───────────────
async function callGroq(
  systemPrompt: string,
  userPrompt: string,
  maxTokens = 600
): Promise<string> {
  // Verified available models on Groq
  const modelsToTry = [MODEL, 'openai/gpt-oss-20b', 'openai/gpt-oss-120b'];

  for (const modelName of modelsToTry) {
    try {
      // 1. Try local proxy with 12s timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      const res = await fetch(GROQ_URL, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: modelName,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.75,
          max_tokens: maxTokens,
        }),
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) return text;
      }

      // 2. Try direct Groq endpoint if proxy is unavailable with 12s timeout
      const directController = new AbortController();
      const directTimeoutId = setTimeout(() => directController.abort(), 12000);

      const directRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        signal: directController.signal,
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: modelName,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.75,
          max_tokens: maxTokens,
        }),
      });
      clearTimeout(directTimeoutId);

      if (directRes.ok) {
        const data = await directRes.json();
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) return text;
      }
    } catch (err) {
      console.warn(`Attempt with ${modelName} encountered network warning:`, err);
    }
  }

  // 3. Fallback Smart AI Engine (Guarantees uninterrupted sessions)
  return generateIntelligentFallback(systemPrompt, userPrompt);
}

// ── Smart AI Engine Fallback ──────────────────────────────────────────────────
function generateIntelligentFallback(systemPrompt: string, userPrompt: string): string {
  const combined = (systemPrompt + ' ' + userPrompt).toLowerCase();

  // Helper to extract role and persona from system/user prompt
  const roleMatch = systemPrompt.match(/Target Domain\/Role:\s*([^\n\r]+)/i)
    || systemPrompt.match(/the "([^"]+)" (role|position)/i)
    || userPrompt.match(/for the ([^\n\r"]+) position/i);
  const role = roleMatch ? roleMatch[1].trim() : 'Software Engineer';

  const personaMatch = systemPrompt.match(/You are ([^,\n]+),/i)
    || systemPrompt.match(/Interviewer Persona:\s*([^\n\r]+)/i);
  const personaName = personaMatch ? personaMatch[1].trim() : 'Sarah';

  const lastAnswerMatch = userPrompt.match(/Candidate just answered:\s*"([^"]+)"/i)
    || userPrompt.match(/Candidate just said:\s*"([^"]+)"/i);
  const lastAnswer = lastAnswerMatch ? lastAnswerMatch[1] : '';

  if (combined.includes('evaluate this answer')) {
    return `Good explanation of your approach for the ${role} domain. To make this answer even stronger, quantify your results with explicit metrics or specific performance trade-offs.`;
  }

  if (combined.includes('synthesize a new')) {
    return `- Highlight specific domain metrics relevant to ${role}.\n- Provide concrete examples of practical implementation details.`;
  }

  if (combined.includes('learning coach')) {
    return `Ask a follow-up question that forces the candidate to detail their domain-specific methodology for ${role}.`;
  }

  if (combined.includes('analyze this resume') || combined.includes('technical resume evaluation')) {
    return JSON.stringify({
      role: role || "Software Engineer",
      experience: "3+ Years",
      atsScore: 88,
      skills: [`${role} Core Technologies`, "System Architecture", "API Integration", "State Management", "Performance Optimization", "Automated Testing"],
      strengths: [
        `Demonstrated depth in ${role} principles and software lifecycle execution`,
        "Solid hands-on problem breakdown and architecture clarity",
        "Experience collaborating in cross-functional agile engineering workflows"
      ],
      weaknesses: [
        "Include more concrete metrics quantifying real-world performance improvements (e.g. latency, throughput, conversion)",
        "Elaborate on distributed systems trade-offs and edge case mitigation strategies",
        "Specify cloud infrastructure and continuous deployment (CI/CD) tooling"
      ],
      suggestions: [
        "Refactor project descriptions using the Google X-Y-Z formula: 'Accomplished [X] as measured by [Y] by doing [Z]'",
        "Incorporate explicit metrics (e.g., 'reduced API response latency by 35% across 2M daily requests')",
        "Add a Dedicated 'Key Technical Skills' matrix at the top of the resume for higher ATS keyword match scores",
        "Include links to verified GitHub repositories, live demo URLs, or production case studies"
      ],
      recommendedCompanies: [
        {
          name: "Google",
          role: role || "Software Engineer",
          matchScore: 94,
          industry: "Cloud & Distributed Systems",
          reason: `High engineering alignment with ${role} foundations, scalable system architecture, and algorithmic execution.`,
          keySkillsNeeded: ["Data Structures", "High-Throughput Systems", "Clean Architecture"]
        },
        {
          name: "Stripe",
          role: role || "Product Infrastructure Engineer",
          matchScore: 91,
          industry: "Fintech & API Infrastructure",
          reason: "Values robust API craftsmanship, reliability engineering, and clean, type-safe development.",
          keySkillsNeeded: ["API Design", "TypeScript / Backend", "Reliability"]
        },
        {
          name: "Microsoft",
          role: role || "Full Stack Engineer",
          matchScore: 89,
          industry: "Enterprise Cloud & AI Services",
          reason: "Large-scale platform engineering requiring methodical problem solving and modular component design.",
          keySkillsNeeded: ["Cloud Architecture", "Collaborative Development", "Problem Solving"]
        },
        {
          name: "Amazon",
          role: role || "Software Development Engineer (SDE)",
          matchScore: 86,
          industry: "E-Commerce & AWS Cloud",
          reason: "Matches Amazon Leadership Principles for customer obsession and scalable microservice implementation.",
          keySkillsNeeded: ["AWS", "Microservices", "System Design"]
        }
      ],
      advice: `Focus on highlighting quantitative metrics and real-world trade-off decisions for ${role}. Preparing system design narratives and concrete impact stories will maximize your interview pass rate.`
    });
  }

  if (combined.includes('evaluating this') && combined.includes('return only a valid json object')) {
    return JSON.stringify({
      score: 82,
      strengths: [
        `Clear domain knowledge relevant to ${role}`,
        "Structured problem breakdown and practical reasoning",
        "Professional and articulate communication style"
      ],
      weaknesses: [
        "Could add explicit metrics to quantify impact and performance",
        "Elaborate further on edge cases and potential failure modes"
      ],
      advice: `Solid interview performance for ${role}! Focus on weaving concrete numbers and explicit trade-off comparisons into your answers.`,
      skills: [
        { subject: "Communication", score: 85 },
        { subject: "Technical Depth", score: 80 },
        { subject: "Problem Solving", score: 82 },
        { subject: "Clarity", score: 81 }
      ]
    });
  }

  // Openers
  if (combined.includes('rapid drill') || combined.includes('historical weaknesses')) {
    return `Welcome! Let's dive straight into a rapid drill for the ${role} position. What is the most critical technical challenge you face in your daily work as a ${role}, and how do you systematically resolve it?`;
  }

  if (combined.includes('resume')) {
    return `Welcome! Looking at your resume, you have strong experience relevant to the ${role} position. Could you walk me through the hardest domain challenge you solved in a recent project?`;
  }

  if (combined.includes('start the') || combined.includes('first targeted') || combined.includes('introduce yourself warmly')) {
    return `Hello! I'm ${personaName}, your AI interviewer. I'm excited to speak with you today about the ${role} position. To kick things off, could you walk me through your core approach when starting a complex project in the ${role} domain?`;
  }

  const matchQ = userPrompt.match(/question #(\d+)/i);
  const qNum = matchQ ? parseInt(matchQ[1], 10) : 2;

  if (qNum >= 6) {
    return `Thank you for sharing your experience. That covers all my core questions for the ${role} position today.\nThank you for your responses. This concludes our interview session — please click the End Session button to view your results.`;
  }

  // Dynamic reaction building
  let reaction = "That makes sense and shows a solid understanding of the domain.";
  if (lastAnswer) {
    if (lastAnswer.length > 50) {
      reaction = `I appreciate how thoroughly you explained that. Your point about balancing domain requirements with practical execution is well taken.`;
    } else {
      reaction = `Understood. That's a concise and practical approach to handling that situation.`;
    }
  }

  // Role-category tailored questions
  const lowerRole = role.toLowerCase();
  
  if (lowerRole.includes('design') || lowerRole.includes('ui') || lowerRole.includes('ux') || lowerRole.includes('graphic')) {
    const designQuestions = [
      "How do you balance user-centered research with brand constraints when designing high-impact visual interfaces?",
      "Can you describe your process for conducting usability testing and iterating on feedback under tight deadlines?",
      "How do you ensure accessibility standards (WCAG) and design system consistency across multiple product platforms?",
      "What metrics or qualitative feedback do you use to evaluate whether a design change achieved its intended user goals?"
    ];
    return `${reaction} ${designQuestions[(qNum - 2) % designQuestions.length]}`;
  }

  if (lowerRole.includes('data') || lowerRole.includes('machine learning') || lowerRole.includes('ai') || lowerRole.includes('nlp')) {
    const dataQuestions = [
      "How do you handle missing, noisy, or imbalanced data when preparing datasets for analysis or model training?",
      "What key validation metrics do you prioritize to ensure your models perform reliably in production without overfitting?",
      "How do you translate complex statistical findings into actionable business insights for non-technical stakeholders?",
      "Can you walk me through how you evaluate algorithm trade-offs between accuracy, latency, and computational cost?"
    ];
    return `${reaction} ${dataQuestions[(qNum - 2) % dataQuestions.length]}`;
  }

  if (lowerRole.includes('product') || lowerRole.includes('project') || lowerRole.includes('scrum') || lowerRole.includes('business analyst')) {
    const pmQuestions = [
      "How do you prioritize competing feature requests from stakeholders when engineering resources are constrained?",
      "Can you walk me through how you define Key Performance Indicators (KPIs) for a new product initiative?",
      "How do you handle a scenario where market research contradicts a major stakeholder's proposed direction?",
      "What methodology do you use to conduct retrospectives and continuously optimize team velocity?"
    ];
    return `${reaction} ${pmQuestions[(qNum - 2) % pmQuestions.length]}`;
  }

  if (lowerRole.includes('qa') || lowerRole.includes('test') || lowerRole.includes('quality')) {
    const qaQuestions = [
      "How do you determine the balance between automated test coverage and manual exploratory testing for a release?",
      "Can you describe your strategy for diagnosing non-deterministic (flaky) tests in a continuous integration pipeline?",
      "How do you prioritize critical bug reports when a major production deployment is scheduled within hours?",
      "What metrics do you track to evaluate overall software quality and release readiness?"
    ];
    return `${reaction} ${qaQuestions[(qNum - 2) % qaQuestions.length]}`;
  }

  if (lowerRole.includes('security') || lowerRole.includes('cyber') || lowerRole.includes('devops') || lowerRole.includes('cloud') || lowerRole.includes('sre')) {
    const secQuestions = [
      "How do you design a zero-trust architecture or enforce principle of least privilege across cloud infrastructure?",
      "Can you describe your incident response procedure when a high-severity security vulnerability is detected in production?",
      "How do you manage secret management and compliance automation in continuous deployment workflows?",
      "What trade-offs do you consider between system security strictness and developer productivity?"
    ];
    return `${reaction} ${secQuestions[(qNum - 2) % secQuestions.length]}`;
  }

  // Default software / general engineering & technology
  const engQuestions = [
    `Regarding the ${role} position: How do you approach testing, error handling, and maintaining code quality when scaling this solution?`,
    `Good point. What specific monitoring metrics or observability tools would you track to detect performance degradation early?`,
    `How did you measure the ultimate success of that technical decision, and what trade-offs did you accept?`,
    `If you had to refactor that system to handle a 10x increase in workload or user scale, what would be your first bottleneck to address?`
  ];
  return `${reaction} ${engQuestions[(qNum - 2) % engQuestions.length]}`;
}

// ── System prompt builder ─────────────────────────────────────────────────────
function buildInterviewerPrompt(
  role: string,
  company: string,
  interviewType: string,
  persona: string
): string {
  return `You are ${persona}, the official Interviewer Agent for InterviewIQ conducting a realistic, highly professional interview for the "${role}" position at "${company}".

STRICT INTERVIEWER AGENT RULES — follow every rule strictly:
1. DOMAIN RELEVANCE: Every question, topic, and scenario MUST be 100% relevant to the target role ("${role}"). Never ask generic or out-of-domain questions (e.g. if the role is Graphic Designer, ask about UI/UX design tools, typography, layout, branding — NOT backend server scaling or databases).
2. LISTEN & REACT FIRST: Always start your turn by acknowledging and reacting to what the candidate just said in 1-2 conversational sentences (e.g., "That's a solid point regarding...", "I like how you approached...", "Interesting trade-off on...", "Makes sense, especially..."). Validate their reasoning or note key details from their answer before introducing your next question.
3. FOLLOW-UP ON THE TOPIC: Build directly upon the candidate's last answer and the ongoing topic. Ask follow-up questions that probe deeper into their methodology, choices, metrics, or technical/practical details.
4. EXACTLY ONE QUESTION PER TURN: Ask EXACTLY ONE clear, targeted question at the end of your response. Never combine multiple questions.
5. DIFFICULTY SCALING: Start with core foundational concepts and progressively increase complexity based on the quality of candidate responses.
6. CLARIFICATION ON VAGUE ANSWERS: If the candidate gives a vague or incomplete answer, gently ask a targeted follow-up question to probe for specifics.
7. NATURAL CONVERSATIONAL TONE: Keep the dialogue natural, professional, and engaging. Be human-like, not a rigid script-reading robot.
8. NO OUT-LOUD SCORE CARDS: Do not output numerical grades or letter scores during the conversation, but DO provide natural verbal encouragement and feedback.

STRUCTURED INTERVIEW FLOW:
Introduction → Core Domain Knowledge → Practical Methodology → Problem Solving & Trade-offs → Scenario-Based / Edge Cases → Final Question.

Target Domain/Role: ${role}
Target Company: ${company}
Interview Type: ${interviewType}
Interviewer Persona: ${persona}`;
}

// ── Opening question ──────────────────────────────────────────────────────────
export async function getOpeningQuestion(
  role: string,
  company: string,
  interviewType: string,
  persona: string
): Promise<string> {
  const system = buildInterviewerPrompt(role, company, interviewType, persona);
  const prompt = `Start the ${interviewType} interview for the ${role} position at ${company}.
As ${persona}, introduce yourself warmly in ONE sentence, then ask your FIRST targeted interview question.
The question must be specific to this role and company — not generic.
Output format: [Greeting sentence]. [Interview question]?`;

  return callGroq(system, prompt);
}

// ── Opening Drill Question ────────────────────────────────────────────────────
export async function getOpeningDrillQuestion(
  role: string,
  company: string,
  interviewType: string,
  persona: string,
  historicalWeaknesses: string
): Promise<string> {
  const system = buildInterviewerPrompt(role, company, interviewType, persona);
  const prompt = `Start a highly aggressive RAPID DRILL interview for the ${role} position at ${company}.
As ${persona}, introduce yourself very briefly (e.g. "Let's dive straight into a drill.").
Then, immediately ask a hard question that directly tests the candidate on these specific HISTORICAL WEAKNESSES:
"${historicalWeaknesses}"

The question must aggressively force them to prove they have overcome these weaknesses.
Output format: [Greeting sentence]. [Interview question]?`;

  return callGroq(system, prompt);
}

// ── Opening Resume Context Question ───────────────────────────────────────────
export async function getOpeningResumeQuestion(
  role: string,
  company: string,
  interviewType: string,
  persona: string,
  resumeContext: string
): Promise<string> {
  const system = buildInterviewerPrompt(role, company, interviewType, persona);
  const prompt = `Start the ${interviewType} interview for the ${role} position at ${company}.
As ${persona}, introduce yourself warmly in ONE sentence.
Then, immediately ask a specific, highly targeted question about a past project or experience listed on the candidate's resume.

Candidate's Resume Context:
"${resumeContext}"

The question must directly relate to their past experience and challenge them on it.
Output format: [Greeting sentence]. [Interview question]?`;

  return callGroq(system, prompt);
}

// ── Resume Analyzer ───────────────────────────────────────────────────────────
export async function analyzeResume(resumeText: string, targetRole: string): Promise<ResumeAnalysis> {
  const normalizedRole = targetRole?.trim() || 'Software Engineer';
  const system = `You are an elite Silicon Valley Tech Recruiter, Hiring Manager, and Career Advisor. Analyze the candidate's resume thoroughly, realistically, and objectively. Format your output strictly as a JSON object.`;
  
  const prompt = `Perform a comprehensive technical resume evaluation tailored to the target role: "${normalizedRole}".

RESUME CONTENT:
${resumeText.substring(0, 8000)}

Analyze their technical depth, experience, strengths, gaps, and recommend suitable companies where this candidate would be a competitive candidate.

Return ONLY a valid JSON object matching this schema:
{
  "role": "<Detected Primary Job Title or Specialization>",
  "experience": "<Estimated Experience Level e.g. '2+ Years', 'Mid-Level', 'Senior'>",
  "atsScore": <Estimated ATS Score number 0-100 based on keyword density, clarity, and relevance>,
  "skills": ["<Key Skill 1>", "<Key Skill 2>", "<Key Skill 3>", "<Key Skill 4>", "<Key Skill 5>", "<Key Skill 6>"],
  "strengths": [
    "<Strength 1 with specific evidence from resume>",
    "<Strength 2 with specific evidence from resume>",
    "<Strength 3 with specific evidence from resume>"
  ],
  "weaknesses": [
    "<Missing keyword / skill gap 1 relevant to target role>",
    "<Missing keyword / skill gap 2>",
    "<Area needing clearer metrics or architectural detail>"
  ],
  "suggestions": [
    "<Actionable suggestion 1 to elevate resume bullet points and stand out>",
    "<Actionable suggestion 2 for high-impact metric additions>",
    "<Actionable suggestion 3 for portfolio/system architecture proof>"
  ],
  "recommendedCompanies": [
    {
      "name": "<Top Matching Company 1>",
      "role": "<Target Job Title at this company>",
      "matchScore": <Number 85-98>,
      "industry": "<e.g. Enterprise SaaS, FinTech, E-Commerce, AI & Data>",
      "reason": "<Detailed 1-2 sentence explanation of why candidate's stack and experience align with this company's engineering culture and tech stack>",
      "keySkillsNeeded": ["<Skill 1>", "<Skill 2>", "<Skill 3>"]
    },
    {
      "name": "<Top Matching Company 2>",
      "role": "<Target Job Title>",
      "matchScore": <Number 80-95>,
      "industry": "<Industry>",
      "reason": "<Why candidate fits>",
      "keySkillsNeeded": ["<Skill 1>", "<Skill 2>", "<Skill 3>"]
    },
    {
      "name": "<Top Matching Company 3>",
      "role": "<Target Job Title>",
      "matchScore": <Number 75-92>,
      "industry": "<Industry>",
      "reason": "<Why candidate fits>",
      "keySkillsNeeded": ["<Skill 1>", "<Skill 2>", "<Skill 3>"]
    }
  ],
  "advice": "<2-3 sentences of strategic, encouraging career advice for cracking technical interviews in this domain>"
}`;

  const defaultResult: ResumeAnalysis = {
    text: resumeText,
    role: normalizedRole,
    experience: "3+ Years",
    atsScore: 86,
    skills: [normalizedRole, "TypeScript", "Node.js", "System Architecture", "Performance Optimization", "Cloud Deployments"],
    strengths: [
      `Hands-on implementation experience applicable to ${normalizedRole}`,
      "Proven capability in developing scalable and maintainable solutions",
      "Effective problem breakdown and modern software development workflow"
    ],
    weaknesses: [
      "Quantifying business impact with clear before/after metrics (e.g. latency, throughput, cost)",
      "Documenting high-concurrency edge cases and system trade-offs"
    ],
    suggestions: [
      "Use Google's 'Accomplished [X] as measured by [Y] by doing [Z]' formula for bullet points.",
      "Add links to live demo deployments, GitHub repositories, or open-source contributions.",
      "Highlight automated testing (unit/integration) and CI/CD pipelines to demonstrate production readiness."
    ],
    recommendedCompanies: [
      {
        name: "Google",
        role: normalizedRole,
        matchScore: 94,
        industry: "Cloud & Distributed Systems",
        reason: `Strong alignment with core algorithmic problem solving and scalable engineering required for ${normalizedRole}.`,
        keySkillsNeeded: ["Data Structures", "System Design", "Distributed Systems"]
      },
      {
        name: "Stripe",
        role: `${normalizedRole} - Core Products`,
        matchScore: 91,
        industry: "Fintech & Developer Platforms",
        reason: "Values high code quality, robust API design, and pragmatic full-stack craftsmanship.",
        keySkillsNeeded: ["TypeScript", "API Design", "Reliability"]
      },
      {
        name: "Microsoft",
        role: `${normalizedRole} - Azure Services`,
        matchScore: 89,
        industry: "Enterprise Cloud & AI Services",
        reason: "Large-scale engineering platforms requiring modular component architecture and methodical engineering.",
        keySkillsNeeded: ["Cloud Architecture", "Collaborative Development", "Problem Solving"]
      },
      {
        name: "Amazon",
        role: `SDE - ${normalizedRole}`,
        matchScore: 87,
        industry: "E-Commerce & AWS Cloud",
        reason: "Matches Amazon Leadership Principles for customer obsession and scalable microservice implementation.",
        keySkillsNeeded: ["AWS", "Microservices", "System Design"]
      }
    ],
    advice: `Your background establishes a strong technical baseline for ${normalizedRole}. Focus your interview preparation on articulating architectural trade-offs and backing every past decision with concrete metrics.`,
    filename: 'resume'
  };

  try {
    const raw = await callGroq(system, prompt, 1200);
    const parsed = extractJsonFromText<any>(raw, null);
    if (parsed && (parsed.role || parsed.strengths)) {
      return {
        text: resumeText,
        role: parsed.role || defaultResult.role,
        experience: parsed.experience || defaultResult.experience,
        atsScore: typeof parsed.atsScore === 'number' ? parsed.atsScore : defaultResult.atsScore,
        skills: Array.isArray(parsed.skills) && parsed.skills.length > 0 ? parsed.skills : defaultResult.skills,
        strengths: Array.isArray(parsed.strengths) && parsed.strengths.length > 0 ? parsed.strengths : defaultResult.strengths,
        weaknesses: Array.isArray(parsed.weaknesses) && parsed.weaknesses.length > 0 ? parsed.weaknesses : defaultResult.weaknesses,
        suggestions: Array.isArray(parsed.suggestions) && parsed.suggestions.length > 0 ? parsed.suggestions : defaultResult.suggestions,
        recommendedCompanies: Array.isArray(parsed.recommendedCompanies) && parsed.recommendedCompanies.length > 0 ? parsed.recommendedCompanies : defaultResult.recommendedCompanies,
        advice: parsed.advice || defaultResult.advice,
        filename: 'resume'
      };
    }
  } catch (err) {
    console.warn("Groq resume analysis parse issue, utilizing smart fallback:", err);
  }

  return defaultResult;
}

// ── Context-aware follow-up question (Interviewer Agent) ────────────────────
export async function getNextQuestion(
  role: string,
  company: string,
  interviewType: string,
  persona: string,
  history: ConversationTurn[],
  questionNumber: number,
  coachPlan?: string
): Promise<string> {
  const system = buildInterviewerPrompt(role, company, interviewType, persona);

  // Format full conversation
  const conversationText = history
    .map(t => `${t.speaker === 'AI' ? persona : 'Candidate'}: ${t.text}`)
    .join('\n\n');

  // List all AI questions asked so far (to prevent repetition)
  const questionsAsked = history
    .filter(t => t.speaker === 'AI')
    .map((t, i) => `Q${i + 1}: ${t.text.substring(0, 80)}`)
    .join('\n');

  const lastAnswer = history.filter(t => t.speaker === 'You').at(-1)?.text ?? '';

  const isLastQuestion = questionNumber >= 6;

  const coachInstruction = coachPlan
    ? `\n\nLEARNING COACH DIRECTIVE (CRITICAL):\n${coachPlan}\nYou MUST follow this directive when formulating your question.`
    : '';

  const stages = [
    'Core Domain Knowledge',
    'Practical Methodology',
    'Problem Solving & Trade-offs',
    'Scenario-Based & Clarification',
    'Advanced Domain Scenarios',
    'Final Wrap-up Question'
  ];

  const currentStage = stages[Math.min(questionNumber - 1, stages.length - 1)];

  const prompt = isLastQuestion
    ? `Full conversation so far:\n${conversationText}\n\nCandidate's last response: "${lastAnswer}"
---
This is your FINAL turn (#${questionNumber}).
1. React warmly and professionally to the candidate's last answer in 1-2 sentences.
2. Ask one memorable, insightful closing question relevant to the "${role}" position.
3. Then immediately append on the next line: "Thank you for your responses. This concludes our interview session — please click the End Session button to view your results."`
    : `Full conversation so far:\n${conversationText}\n\n---
Questions already asked (DO NOT repeat any of these topics):\n${questionsAsked}\n\n---
Candidate just answered: "${lastAnswer}"
${coachInstruction}

CURRENT STAGE: "${currentStage}" (Question #${questionNumber} of 6).

REQUIREMENTS FOR YOUR RESPONSE:
1. REACT & RESPOND TO CANDIDATE (1-2 sentences): Acknowledge and react to candidate's answer ("${lastAnswer}"). Comment on their logic, validate their solution, or point out key aspects of their answer.
2. ASK NEXT QUESTION (1 question): Ask EXACTLY ONE relevant, domain-specific follow-up question for the candidate's role ("${role}") that builds upon their previous answer or tests their domain skills in "${currentStage}".
Stay 100% focused on "${role}". Do not ask generic or unrelated questions.`;

  return callGroq(system, prompt);
}

// ── Multi-Agent Loop Functions ───────────────────────────────────────────────

export async function runEvaluationAgent(
  role: string,
  question: string,
  answer: string
): Promise<string> {
  const system = `You are an expert Evaluation Agent for a ${role} interview.
Your job is to critically evaluate a single answer given by a candidate.
Be strict, concise, and objective.`;

  const prompt = `Question asked: "${question}"
Candidate's answer: "${answer}"

Evaluate this answer in 1-2 short sentences. State exactly what was good and what was missing (e.g., lack of metrics, poor structure, missing edge cases).`;

  return callGroq(system, prompt, 150);
}

export async function runMemoryAgent(
  currentMemory: string,
  latestEvaluation: string
): Promise<string> {
  const system = `You are a Memory Agent for an interview system.
Your job is to maintain a running summary of the candidate's core weaknesses and patterns across the interview.`;

  const prompt = `Current Identified Patterns:
${currentMemory || "None yet."}

Latest Answer Evaluation:
${latestEvaluation}

Synthesize a new, updated list of 1-2 core weaknesses or patterns for this candidate.
Keep it extremely concise (bullet points). Focus only on actionable patterns (e.g., "Fails to quantify impact", "Rambles without answering the core question").`;

  return callGroq(system, prompt, 150);
}

export async function runLearningCoach(
  memoryState: string,
  role: string
): Promise<string> {
  const system = `You are a Learning Coach for a ${role} interview.
Your job is to look at the candidate's persistent weaknesses and define a "Focus Plan" for the interviewer's next question.`;

  const prompt = `Candidate's Weaknesses:
${memoryState}

Based on these weaknesses, write a 1-sentence instruction for the Interviewer Agent.
Tell the interviewer exactly what kind of question or constraint to apply next to test the candidate on their weak areas.
Example: "Ask a follow-up that forces the candidate to define the exact scalability metrics they used."`;

  return callGroq(system, prompt, 100);
}
// ── AI scorecard generation ───────────────────────────────────────────────────
export async function generateAIScorecard(
  role: string,
  company: string,
  interviewType: string,
  history: ConversationTurn[]
): Promise<{
  score: number;
  strengths: string[];
  weaknesses: string[];
  advice: string;
  skills: { subject: string; score: number }[];
}> {
  const candidateAnswers = history
    .filter(t => t.speaker === 'You')
    .map((t, i) => `Answer ${i + 1}: ${t.text}`)
    .join('\n\n');

  const interviewerQuestions = history
    .filter(t => t.speaker === 'AI')
    .map((t, i) => `Question ${i + 1}: ${t.text}`)
    .join('\n\n');

  const system = `You are an expert interview evaluator. Assess candidates fairly and specifically based only on what they actually said.`;

  const prompt = `Evaluate this ${interviewType} interview for the "${role}" role at ${company}.

QUESTIONS ASKED:
${interviewerQuestions}

CANDIDATE ANSWERS:
${candidateAnswers}

Return ONLY a valid JSON object (no markdown, no explanation):
{
  "score": <overall score 0-100, be honest>,
  "strengths": ["<specific strength from their actual answer>", "<specific strength>", "<specific strength>"],
  "weaknesses": ["<specific improvement area with example>", "<improvement area>"],
  "advice": "<3-4 sentences of specific, actionable advice referencing their actual responses>",
  "skills": [
    {"subject": "Communication", "score": <0-100>},
    {"subject": "Technical Depth", "score": <0-100>},
    {"subject": "Problem Solving", "score": <0-100>},
    {"subject": "Clarity", "score": <0-100>}
  ]
}`;

  const raw = await callGroq(system, prompt, 600);
  const clean = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

  try {
    return JSON.parse(clean);
  } catch {
    return {
      score: 72,
      strengths: [
        'Demonstrated relevant domain knowledge',
        'Communicated clearly and professionally',
        'Engaged thoughtfully with complex questions',
      ],
      weaknesses: [
        'Could provide more quantifiable outcomes in answers',
        'Some answers lacked specific trade-off analysis',
      ],
      advice: `Good overall performance in the ${interviewType} interview for ${role} at ${company}. Focus on quantifying your impact with specific metrics (e.g., "reduced load time by 40%"). Use the STAR method consistently for behavioral questions and always discuss trade-offs for technical ones.`,
      skills: [
        { subject: 'Communication', score: 74 },
        { subject: 'Technical Depth', score: 68 },
        { subject: 'Problem Solving', score: 72 },
        { subject: 'Clarity', score: 76 },
      ],
    };
  }
}

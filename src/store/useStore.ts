import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { loginWithGoogle, logoutFromFirebase } from '@/lib/firebase';
import { fetchUserInterviews, saveInterviewResult } from '@/lib/db';

export interface User {
  name: string;
  email: string;
  photoURL?: string;
  googleLinked?: boolean;
  githubLinked?: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  targetRole: string;
  targetCompany: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  aiPersona: 'Sarah' | 'David';
}

export interface RecommendedCompany {
  name: string;
  role: string;
  matchScore: number;
  industry: string;
  reason: string;
  keySkillsNeeded: string[];
}

export interface ResumeAnalysis {
  text: string;
  role: string;
  experience: string;
  atsScore?: number;
  skills?: string[];
  strengths: string[];
  weaknesses: string[];
  suggestions?: string[];
  recommendedCompanies?: RecommendedCompany[];
  advice: string;
  filename: string;
}

export interface InterviewRecord {
  id: string;
  interviewId: string;
  userId: string;
  role: string;
  company?: string;
  interviewType: string;
  difficulty: string;
  date: string; // ISO timestamp
  duration: string; // "12 min 30 sec"
  durationSeconds: number; // numeric duration
  overallScore: number;
  technicalScore: number;
  communicationScore: number;
  problemSolvingScore: number;
  clarityScore: number;
  questionsAsked: number;
  questionsAnswered: number;
  strengths: string[];
  weaknesses: string[];
  feedback: string;
  // Backward compatibility fields
  score: number;
  type: string;
  advice: string;
  skills: { subject: string; score: number }[];
}

interface AppState {
  user: User | null;
  profile: UserProfile;
  history: InterviewRecord[];
  resumeData: ResumeAnalysis | null;
  verifiedSkills: string[];
  login: (email: string) => Promise<void>;
  loginGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (profile: Partial<UserProfile>) => void;
  setResumeData: (data: ResumeAnalysis | null) => void;
  addVerifiedSkill: (skill: string) => void;
  addInterview: (record: Partial<InterviewRecord>) => Promise<void>;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Candidate Name',
  email: 'email@example.com',
  targetRole: 'Software Engineer',
  targetCompany: 'Google',
  difficulty: 'Intermediate',
  aiPersona: 'Sarah',
};

// Defensive helper to map Firestore / raw records to normalized InterviewRecord
function sanitizeRecord(r: any, defaultUserId = ''): InterviewRecord {
  const overall = Number(r.overallScore ?? r.score ?? 75) || 75;
  const tech = Number(r.technicalScore ?? r.skills?.find((s: any) => s.subject === 'Technical Depth')?.score ?? overall) || overall;
  const comm = Number(r.communicationScore ?? r.skills?.find((s: any) => s.subject === 'Communication')?.score ?? overall) || overall;
  const prob = Number(r.problemSolvingScore ?? r.skills?.find((s: any) => s.subject === 'Problem Solving')?.score ?? overall) || overall;
  const clar = Number(r.clarityScore ?? r.skills?.find((s: any) => s.subject === 'Clarity')?.score ?? overall) || overall;

  const isoDate = r.date && !isNaN(Date.parse(r.date)) ? new Date(r.date).toISOString() : (r.timestamp || new Date().toISOString());

  return {
    id: r.id || r.interviewId || `int_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    interviewId: r.interviewId || r.id || `int_${Date.now()}`,
    userId: r.userId || defaultUserId,
    role: r.role || 'Software Engineer',
    company: r.company || 'Tech Company',
    interviewType: r.interviewType || r.type || 'Mixed',
    difficulty: r.difficulty || 'Intermediate',
    date: isoDate,
    duration: r.duration || '5 min 0 sec',
    durationSeconds: Number(r.durationSeconds) || 300,
    overallScore: Math.min(100, Math.max(0, overall)),
    technicalScore: Math.min(100, Math.max(0, tech)),
    communicationScore: Math.min(100, Math.max(0, comm)),
    problemSolvingScore: Math.min(100, Math.max(0, prob)),
    clarityScore: Math.min(100, Math.max(0, clar)),
    questionsAsked: Number(r.questionsAsked) || 6,
    questionsAnswered: Number(r.questionsAnswered) || 6,
    strengths: Array.isArray(r.strengths) ? r.strengths : ['Clear communication'],
    weaknesses: Array.isArray(r.weaknesses) ? r.weaknesses : ['Add specific metrics'],
    feedback: r.feedback || r.advice || 'Good performance overall.',
    // Backward compatibility aliases
    score: Math.min(100, Math.max(0, overall)),
    type: r.interviewType || r.type || 'Mixed',
    advice: r.feedback || r.advice || 'Good performance overall.',
    skills: r.skills || [
      { subject: 'Communication', score: Math.min(100, Math.max(0, comm)) },
      { subject: 'Technical Depth', score: Math.min(100, Math.max(0, tech)) },
      { subject: 'Problem Solving', score: Math.min(100, Math.max(0, prob)) },
      { subject: 'Clarity', score: Math.min(100, Math.max(0, clar)) }
    ]
  };
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      profile: DEFAULT_PROFILE,
      history: [],
      resumeData: null,
      verifiedSkills: [],

      login: async (email: string) => {
        const name = email.split('@')[0].split('.').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
        const newUser: User = {
          name,
          email,
          photoURL: `https://api.dicebear.com/7.x/adventurer/svg?seed=${email}`,
          googleLinked: false,
          githubLinked: false,
        };

        // Load isolated Firestore records for this specific user
        let dbHistory: InterviewRecord[] = [];
        try {
          const records = await fetchUserInterviews(email);
          dbHistory = records.map(r => sanitizeRecord(r, email));
        } catch (err) {
          console.warn("Firestore history fetch failed:", err);
        }

        set({ 
          user: newUser,
          profile: {
            name: newUser.name,
            email: newUser.email,
            targetRole: 'Software Engineer',
            targetCompany: 'Google',
            difficulty: 'Intermediate',
            aiPersona: 'Sarah',
          },
          history: dbHistory
        });
      },

      loginGoogle: async () => {
        const firebaseUser = await loginWithGoogle();
        if (!firebaseUser) throw new Error('Google sign-in failed');

        const googleUser: User = {
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
          email: firebaseUser.email || '',
          photoURL: firebaseUser.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${firebaseUser.email}`,
          googleLinked: true,
          githubLinked: false,
        };

        // Load isolated Firestore records for this specific Google user
        let dbHistory: InterviewRecord[] = [];
        try {
          const records = await fetchUserInterviews(googleUser.email);
          dbHistory = records.map(r => sanitizeRecord(r, googleUser.email));
        } catch {
          console.warn('Could not load Firestore history for Google user.');
        }

        set({
          user: googleUser,
          profile: {
            name: googleUser.name,
            email: googleUser.email,
            targetRole: 'Software Engineer',
            targetCompany: 'Google',
            difficulty: 'Intermediate',
            aiPersona: 'Sarah',
          },
          history: dbHistory
        });
      },

      logout: async () => {
        try {
          await logoutFromFirebase();
        } catch (err) {
          console.error("Firebase logout failed:", err);
        }
        set({ user: null, history: [], resumeData: null });
      },

      updateProfile: (profileUpdates) => {
        set((state) => ({
          profile: { ...state.profile, ...profileUpdates },
        }));
      },

      setResumeData: (data) => {
        set({ resumeData: data });
      },

      addVerifiedSkill: (skill) => {
        set((state) => ({
          verifiedSkills: state.verifiedSkills.includes(skill) 
            ? state.verifiedSkills 
            : [...state.verifiedSkills, skill]
        }));
      },

      addInterview: async (rawRecord) => {
        const currentUser = get().user;
        const userId = currentUser?.email || 'guest_user';
        const normalizedRecord = sanitizeRecord({ ...rawRecord, userId }, userId);

        if (currentUser && currentUser.email) {
          try {
            await saveInterviewResult(currentUser.email, normalizedRecord);
          } catch (err) {
            console.error("Could not sync record to Firestore:", err);
          }
        }

        set((state) => ({
          history: [normalizedRecord, ...state.history],
        }));
      },
    }),
    {
      name: 'interviewiq-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);


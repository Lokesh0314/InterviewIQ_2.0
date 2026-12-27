import { db } from './firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where
} from 'firebase/firestore';

export interface FirebaseInterviewRecord {
  id?: string;
  userId: string;
  interviewId: string;
  role: string;
  company?: string;
  interviewType: string;
  difficulty: string;
  date: string; // ISO 8601 string
  duration: string;
  durationSeconds: number;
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
  timestamp: string;
  // Legacy aliases
  score?: number;
  type?: string;
  advice?: string;
  skills?: { subject: string; score: number }[];
}

// Save completed mock interview report
export const saveInterviewResult = async (userId: string, record: Omit<FirebaseInterviewRecord, 'userId' | 'timestamp'>) => {
  try {
    const docRef = await addDoc(collection(db, "interviews"), {
      userId,
      ...record,
      timestamp: record.date || new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error saving interview to Firestore:", error);
    throw error;
  }
};

// Fetch user's previous mock sessions (User Isolated Query)
export const fetchUserInterviews = async (userId: string) => {
  try {
    if (!userId) return [];
    const q = query(
      collection(db, "interviews"), 
      where("userId", "==", userId)
    );
    const querySnapshot = await getDocs(q);
    const records: FirebaseInterviewRecord[] = [];
    querySnapshot.forEach((doc) => {
      records.push({ id: doc.id, ...doc.data() } as FirebaseInterviewRecord);
    });
    
    // Sort by timestamp descending in JS
    records.sort((a, b) => (b.timestamp || b.date || '').localeCompare(a.timestamp || a.date || ''));
    return records;
  } catch (error) {
    console.error("Error fetching interviews from Firestore:", error);
    return [];
  }
};

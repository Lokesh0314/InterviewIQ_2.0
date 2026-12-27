import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useStore } from '@/store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, 
  Send, 
  Bot,
  User,
  Sparkles
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
}

const INITIAL_COACH_MESSAGES: ChatMessage[] = [
  {
    id: '1',
    sender: 'ai',
    text: "Hello! I'm your AI Interview Coach. I've analyzed your recent System Design mock session.\n\nYour core scalability arguments were strong, but you need to practice hashing ring details and consistent database sharding configurations. Ask me anything about system design, STAR behavioral responses, or how to phrase database sharding trade-offs!"
  }
];

export default function Coach() {
  const profile = useStore((state) => state.profile);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_COACH_MESSAGES);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: inputValue
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      let responseText = "That's a very common question in technical interviews. Let me break down the response structure for you:\n\n";
      
      const query = inputValue.toLowerCase();
      if (query.includes('consistent hashing') || query.includes('sharding') || query.includes('database')) {
        responseText += `**Consistent Hashing Explanation**:\n\n1. **The Hash Ring**: Imagine a ring with values from 0 to 2^32-1. Both servers and database keys are hashed and mapped to this ring.\n2. **Mapping Keys**: A key is assigned to the first server it encounters moving clockwise.\n3. **Why it matters**: In standard hashing (hash(key) % N), adding a server moves almost all keys. With consistent hashing, only a fraction of keys (K/N) are remapped. This protects databases from cache-stampede issues.\n\n**Interviewer Pro-tip**: Mention virtual nodes (vnodes) to prevent uneven key distribution across servers. It shows senior-level depth!`;
      } else if (query.includes('star') || query.includes('behavioral')) {
        responseText += `**How to Master the STAR Method**:\n\n* **Situation**: Briefly describe the context (15% of your answer).\n* **Task**: State what your specific responsibility was (10%).\n* **Action**: Explain the exact steps you took. Use "I", not "we" (60% of your answer).\n* **Result**: Explain what happened. *Must be quantified* (e.g. "reduced latency by 40%") (15%).\n\n**Interviewer Pro-tip**: Always highlight a failure or bottleneck you overcame in the 'Action' phase to show resilience.`;
      } else if (query.includes('cap') || query.includes('cap theorem')) {
        responseText += `**The CAP Theorem (Consistency, Availability, Partition Tolerance)**:\n\n1. In distributed databases, you can only guarantee **two out of three** properties when a network partition (P) occurs.\n2. Since partitions are inevitable, your system design must choose between **Consistency** (all nodes see same data) or **Availability** (every query gets a non-error response).\n\n**Interviewer Pro-tip**: Relate this to databases. E.g. "For MongoDB we prioritize CP, but for DynamoDB/Cassandra we prioritize AP and support eventual consistency."`;
      } else {
        responseText += `To structure this answer for your **${profile.targetRole}** target role at **${profile.targetCompany}**:\n\n1. **State the core constraint**: Outline database scaling or API architectural implications immediately.\n2. **Discuss trade-offs**: Mention why you would choose MongoDB vs PostgreSQL, or monolith vs microservices.\n3. **STAR Frame**: Structure your engineering decisions as active actions you took under concrete performance bottlenecks.\n\nIs there a specific engineering scenario or behavioral query you would like me to frame?`;
      }

      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: responseText
      };

      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1200);
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-10rem)] flex flex-col text-[#F8FAFC]">
      
      {/* Chat Container */}
      <Card className="flex-1 flex flex-col p-0 overflow-hidden bg-[#111827] border border-[#7C3AED]/25 relative shadow-2xl rounded-3xl">
        
        {/* Header */}
        <div className="p-5 border-b border-white/10 bg-[#080B14]/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 flex items-center justify-center text-[#06B6D4] shadow-md">
              <Brain size={22} />
            </div>
            <div>
              <h2 className="font-extrabold font-display text-base text-[#F8FAFC] flex items-center gap-2">
                AI Interview Coach <Sparkles size={14} className="text-[#06B6D4] animate-pulse" />
              </h2>
              <p className="text-xs text-[#10B981] flex items-center gap-1.5 mt-0.5 font-semibold">
                <span className="w-1.5 h-1.5 bg-[#10B981] rounded-full animate-ping" /> Active Assistant Session
              </p>
            </div>
          </div>
          <span className="text-xs text-[#94A3B8] font-mono bg-[#080B14] px-3 py-1 rounded-full border border-white/10">Model: Gemini 3.5 Flash</span>
        </div>

        {/* Messages Area */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6 scrollbar-thin bg-[#111827]">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-4 items-start ${msg.sender === 'user' ? 'justify-end' : ''}`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#7C3AED] to-[#06B6D4] flex items-center justify-center text-white shrink-0 shadow-md">
                    <Bot size={18} />
                  </div>
                )}
                
                <div className={`p-4.5 rounded-2xl max-w-[85%] text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.sender === 'user'
                    ? 'bg-[#7C3AED] text-white rounded-tr-xs shadow-lg shadow-[#7C3AED]/25 font-medium'
                    : 'bg-[#080B14] border border-white/10 text-[#F8FAFC]/90 rounded-tl-xs shadow-md'
                }`}>
                  {msg.text}
                </div>

                {msg.sender === 'user' && (
                  <div className="w-9 h-9 rounded-xl bg-[#06B6D4] flex items-center justify-center text-[#080B14] shrink-0 font-bold shadow-md">
                    <User size={18} />
                  </div>
                )}
              </motion.div>
            ))}

            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4 items-start">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#7C3AED] to-[#06B6D4] flex items-center justify-center text-white shrink-0 shadow-md">
                  <Bot size={18} />
                </div>
                <div className="p-4 rounded-2xl bg-[#080B14] border border-white/10 text-[#94A3B8] rounded-tl-xs flex items-center gap-2 text-xs font-semibold">
                  AI Coach is compiling advice
                  <span className="flex gap-1"><span className="animate-bounce font-extrabold text-[#06B6D4]">.</span><span className="animate-bounce font-extrabold text-[#06B6D4]" style={{animationDelay: '150ms'}}>.</span><span className="animate-bounce font-extrabold text-[#06B6D4]" style={{animationDelay: '300ms'}}>.</span></span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={chatEndRef} />
        </div>

        {/* Quick suggestions */}
        <div className="p-3 bg-[#080B14]/60 border-t border-white/10 flex flex-wrap gap-2">
          {[
            "Explain database sharding",
            "What is CAP Theorem?",
            "Draft a STAR method behavioral answer"
          ].map(suggest => (
            <button 
              key={suggest} 
              onClick={() => { setInputValue(suggest); }}
              className="text-xs px-3.5 py-1.5 rounded-full border border-white/10 bg-[#111827] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#06B6D4]/40 hover:bg-[#7C3AED]/15 transition-all font-semibold cursor-pointer"
            >
              {suggest}
            </button>
          ))}
        </div>

        {/* Message Input Box */}
        <div className="p-4 border-t border-white/10 bg-[#080B14] flex gap-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
            placeholder="Ask the coach for scaling tips or STAR frameworks..."
            className="flex-1 bg-[#111827] border border-white/15 rounded-xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#7C3AED] transition-all placeholder:text-[#94A3B8]"
          />
          <Button onClick={handleSend} glow size="sm" className="w-12 h-12 p-0 flex items-center justify-center shrink-0">
            <Send size={18} />
          </Button>
        </div>

      </Card>
    </div>
  );
}


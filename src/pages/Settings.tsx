import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useStore } from '@/store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Settings as SettingsIcon, 
  User, 
  Sliders, 
  CheckCircle,
  Sparkles,
  ShieldAlert,
  Save
} from 'lucide-react';

export default function Settings() {
  const profile = useStore((state) => state.profile);
  const updateProfile = useStore((state) => state.updateProfile);

  const [activeTab, setActiveTab] = useState<'profile' | 'interview'>('profile');
  const [formData, setFormData] = useState({
    name: profile.name,
    email: profile.email,
    targetRole: profile.targetRole,
    targetCompany: profile.targetCompany,
    difficulty: profile.difficulty,
    aiPersona: profile.aiPersona,
  });

  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-3xl font-display font-bold text-text flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-primary/20 border border-primary/30 text-primary">
              <SettingsIcon size={24} className="animate-spin-slow" />
            </span>
            Settings & Configuration
          </h1>
          <p className="text-muted text-sm mt-1">Manage your candidate profile and customize AI interviewer preferences.</p>
        </div>

        <motion.div 
          whileHover={{ scale: 1.03 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/40 border border-secondary/30 text-secondary text-xs font-mono font-medium self-start md:self-auto"
        >
          <Sparkles size={14} className="animate-pulse" />
          <span>System Engine v2.4 Active</span>
        </motion.div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Navigation Tabs */}
        <aside className="w-full md:w-64 space-y-2 shrink-0">
          {[
            { id: 'profile', name: 'Profile Settings', icon: <User size={18} /> },
            { id: 'interview', name: 'AI Interviewer Setup', icon: <Sliders size={18} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`relative w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium text-sm transition-all duration-300 ${
                activeTab === tab.id
                  ? 'text-white font-semibold shadow-lg shadow-primary/10'
                  : 'text-muted hover:text-text hover:bg-white/5 border border-transparent'
              }`}
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="settings-tab-active"
                  className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/10 border border-primary/40 rounded-xl"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className={`relative z-10 ${activeTab === tab.id ? 'text-primary' : 'text-muted'}`}>
                {tab.icon}
              </span>
              <span className="relative z-10">{tab.name}</span>
            </button>
          ))}

          {/* Quick Info Box */}
          <div className="p-4 rounded-2xl bg-card border border-white/5 space-y-2 mt-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-secondary">
              <ShieldAlert size={14} />
              <span>Data Privacy Guarantee</span>
            </div>
            <p className="text-[11px] text-muted leading-relaxed">
              Your mock interview voice streams & evaluation parameters are stored locally on your device session.
            </p>
          </div>
        </aside>

        {/* Content Form */}
        <div className="flex-1">
          <form onSubmit={handleSave} className="space-y-6">
            
            <AnimatePresence mode="wait">
              {activeTab === 'profile' && (
                <motion.div
                  key="profile-tab"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="space-y-6 bg-card border-white/10 p-6 rounded-2xl shadow-xl">
                    <div className="flex items-center justify-between pb-4 border-b border-white/10">
                      <div className="flex items-center gap-2.5">
                        <User className="text-primary" size={20} />
                        <h3 className="font-bold text-lg font-display text-text">Personal Details</h3>
                      </div>
                      <span className="text-xs text-muted font-mono">ID: CAND-94820</span>
                    </div>

                    <div className="space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-muted uppercase tracking-wider">Full Name</label>
                          <input 
                            type="text" 
                            value={formData.name} 
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-sm text-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted/50"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-muted uppercase tracking-wider">Email Address</label>
                          <input 
                            type="email" 
                            value={formData.email} 
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-sm text-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted/50"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-muted uppercase tracking-wider">Target Job Role</label>
                          <input 
                            type="text" 
                            value={formData.targetRole} 
                            onChange={(e) => setFormData({...formData, targetRole: e.target.value})}
                            className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-sm text-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted/50"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-muted uppercase tracking-wider">Target Company</label>
                          <input 
                            type="text" 
                            value={formData.targetCompany} 
                            onChange={(e) => setFormData({...formData, targetCompany: e.target.value})}
                            className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-sm text-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted/50"
                          />
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )}

              {activeTab === 'interview' && (
                <motion.div
                  key="interview-tab"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="space-y-6 bg-card border-white/10 p-6 rounded-2xl shadow-xl">
                    <div className="flex items-center justify-between pb-4 border-b border-white/10">
                      <div className="flex items-center gap-2.5">
                        <Sliders className="text-secondary" size={20} />
                        <h3 className="font-bold text-lg font-display text-text">Interviewer Preferences</h3>
                      </div>
                      <span className="text-xs text-secondary font-mono">Gemini 1.5 Pro</span>
                    </div>

                    <div className="space-y-6">
                      {/* Difficulty Settings */}
                      <div className="space-y-3">
                        <label className="text-xs font-semibold text-muted uppercase tracking-wider">Difficulty Level</label>
                        <div className="grid grid-cols-3 gap-3">
                          {(['Beginner', 'Intermediate', 'Advanced'] as const).map((level) => {
                            const isSelected = formData.difficulty === level;
                            return (
                              <motion.div 
                                key={level}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setFormData({...formData, difficulty: level})}
                                className={`p-3.5 rounded-xl border text-center cursor-pointer transition-all ${
                                  isSelected 
                                    ? 'bg-primary/20 border-primary text-white font-semibold ring-1 ring-primary/40 shadow-lg shadow-primary/10' 
                                    : 'bg-background/80 border-white/10 text-muted hover:border-white/20 hover:text-text'
                                }`}
                              >
                                <p className="text-sm font-medium">{level}</p>
                              </motion.div>
                            );
                          })}
                        </div>
                        <p className="text-xs text-muted leading-relaxed">
                          Advanced mode pushes you on edge cases, API consistency trade-offs, and micro-optimizations.
                        </p>
                      </div>

                      {/* AI Persona */}
                      <div className="space-y-3">
                        <label className="text-xs font-semibold text-muted uppercase tracking-wider">AI Persona Model</label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {[
                            { id: 'Sarah', name: 'Sarah (Analytical)', desc: 'Strict, details-driven, presses heavily on database and scale mechanics.' },
                            { id: 'David', name: 'David (Collaborative)', desc: 'Friendly, brainstorms with you, focuses on practical architectural compromises.' },
                          ].map((persona) => {
                            const isSelected = formData.aiPersona === persona.id;
                            return (
                              <motion.div
                                key={persona.id}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setFormData({...formData, aiPersona: persona.id as any})}
                                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                                  isSelected 
                                    ? 'bg-secondary/15 border-secondary text-white ring-1 ring-secondary/40 shadow-lg shadow-secondary/10' 
                                    : 'bg-background/80 border-white/10 text-muted hover:border-white/20 hover:text-text'
                                }`}
                              >
                                <h4 className="font-bold text-sm mb-1 text-text flex items-center justify-between">
                                  {persona.name}
                                  {isSelected && <span className="w-2 h-2 rounded-full bg-secondary shadow-glow-secondary" />}
                                </h4>
                                <p className="text-xs text-muted leading-normal">{persona.desc}</p>
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Save Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <div className="flex-1">
                {saveSuccess && (
                  <motion.p 
                    initial={{ opacity: 0, x: -10 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    className="text-emerald-400 text-sm flex items-center gap-2 font-medium"
                  >
                    <CheckCircle size={16} /> Changes saved successfully!
                  </motion.p>
                )}
              </div>
              <Button type="submit" variant="primary" className="gap-2">
                <Save size={16} /> Save Changes
              </Button>
            </div>

          </form>
        </div>

      </div>

    </motion.div>
  );
}


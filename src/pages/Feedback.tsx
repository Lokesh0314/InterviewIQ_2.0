import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Star, Zap, CheckCircle, XCircle, Download } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function Feedback() {
  const navigate = useNavigate();
  const history = useStore((state) => state.history);

  if (history.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-6 text-[#F8FAFC]">
        <div className="w-16 h-16 rounded-2xl bg-[#7C3AED]/15 border border-[#7C3AED]/30 flex items-center justify-center text-[#06B6D4] mx-auto shadow-xl">
          <Star size={32} />
        </div>
        <div>
          <h2 className="text-2xl font-bold font-display text-[#F8FAFC]">No Reports Available</h2>
          <p className="text-[#94A3B8] text-sm mt-2">You haven't completed any mock interviews yet. Start your first session to view a detailed performance breakdown.</p>
        </div>
        <Button onClick={() => navigate('/dashboard/setup')} glow>Start Mock Interview</Button>
      </div>
    );
  }

  const latest = history[0];

  const radarData = latest.skills.map(skill => ({
    subject: skill.subject,
    A: skill.score,
    fullMark: 100
  }));

  const handleDownloadPDF = async () => {
    const input = document.getElementById('report-content');
    if (!input) return;

    try {
      const canvas = await html2canvas(input, {
        scale: 2,
        backgroundColor: '#080B14',
        windowWidth: 1200,
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`InterviewIQ_Report_${latest.id}.pdf`);
    } catch (error) {
      console.error("Error generating PDF", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  return (
    <div id="report-content" className="max-w-6xl mx-auto space-y-8 p-4 text-[#F8FAFC]">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#111827] text-[#94A3B8] text-xs mb-3 border border-white/10">
            Session ID: {latest.id}
          </div>
          <h1 className="text-3xl font-display font-extrabold text-[#F8FAFC]">Feedback Scorecard</h1>
          <p className="text-[#94A3B8] mt-1 text-sm">{latest.role} Mock Interview ({latest.type})</p>
        </div>
        <div className="text-right flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
          <Button onClick={handleDownloadPDF} variant="outline" className="gap-2 text-xs font-bold">
            <Download size={16} /> Download PDF
          </Button>
          <div className="text-center bg-[#111827] border border-[#7C3AED]/30 rounded-2xl p-3 px-6 shadow-2xl">
            <p className="text-[10px] text-[#94A3B8] uppercase tracking-wider font-extrabold mb-0.5">Overall Score</p>
            <p className="text-3xl font-extrabold text-[#06B6D4]">{latest.score}<span className="text-sm text-[#94A3B8]">/100</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Radar Chart - MAIN SECTION */}
        <Card className="lg:col-span-2 flex flex-col items-center justify-center p-8 bg-[#111827] border border-white/10">
          <h3 className="font-bold mb-6 w-full text-left font-display text-lg text-[#F8FAFC]">Skill Matrix Radar</h3>
          <div className="w-full h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 600 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Score" dataKey="A" stroke="#7C3AED" fill="#7C3AED" fillOpacity={0.4} strokeWidth={2.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Strengths & Weaknesses */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-[#10B981]/30 bg-[#10B981]/5">
            <h3 className="text-xs font-extrabold flex items-center gap-2 text-[#10B981] mb-4 uppercase tracking-wider">
              <CheckCircle size={16}/> Key Strengths
            </h3>
            <ul className="space-y-4">
              {latest.strengths.map((str, idx) => (
                <li key={idx} className="flex gap-3">
                  <div className="mt-0.5 shrink-0"><Star size={16} className="text-[#10B981]" /></div>
                  <div>
                    <p className="font-bold text-xs text-[#F8FAFC]">Strength #{idx + 1}</p>
                    <p className="text-xs text-[#94A3B8] mt-0.5 leading-relaxed">{str}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="border-[#F59E0B]/30 bg-[#F59E0B]/5">
            <h3 className="text-xs font-extrabold flex items-center gap-2 text-[#F59E0B] mb-4 uppercase tracking-wider">
              <XCircle size={16}/> Focus Areas
            </h3>
            <ul className="space-y-4">
              {latest.weaknesses.map((weak, idx) => (
                <li key={idx} className="flex gap-3">
                  <div className="mt-0.5 shrink-0"><Zap size={16} className="text-[#F59E0B]" /></div>
                  <div>
                    <p className="font-bold text-xs text-[#F8FAFC]">Topic #{idx + 1}</p>
                    <p className="text-xs text-[#94A3B8] mt-0.5 leading-relaxed">{weak}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      {/* Coach Advice */}
      <Card className="bg-gradient-to-r from-[#7C3AED]/20 via-[#111827] to-[#06B6D4]/20 border border-[#7C3AED]/30 p-8 shadow-2xl">
        <h2 className="text-xl font-bold mb-3 font-display text-[#F8FAFC]">AI Coach Custom Roadmap</h2>
        <p className="text-sm text-[#94A3B8] leading-relaxed max-w-4xl">
          {latest.advice}
        </p>
        <Button onClick={() => navigate('/dashboard/coach')} className="mt-5 text-xs font-bold" glow>
          Consult AI Coach
        </Button>
      </Card>
    </div>
  );
}


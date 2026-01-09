
import React, { useState } from 'react';
import { Patient, Vitals, AIReport } from '../types';
import { 
  ArrowLeft, 
  ChevronRight, 
  Zap, 
  Thermometer, 
  Heart, 
  Weight,
  FlaskConical,
  Activity,
  CheckCircle2,
  FileText,
  Loader2,
  Square,
  CheckSquare,
  Pill
} from 'lucide-react';
import { analyzeSymptoms, generatePrescription } from '../services/geminiService';

interface ConsultationViewProps {
  patient: Patient;
  onClose: () => void;
}

const ConsultationView: React.FC<ConsultationViewProps> = ({ patient, onClose }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [symptoms, setSymptoms] = useState('');
  const [vitals, setVitals] = useState<Vitals>({
    bloodPressure: '120/80',
    heartRate: 75,
    temperature: 36.6,
    weight: 70
  });
  // Local state for current medications to allow modification during consult
  const [currentMeds, setCurrentMeds] = useState<string[]>(patient.medications.map(m => m.name));
  const [aiReport, setAiReport] = useState<AIReport | null>(null);
  const [prescription, setPrescription] = useState('');
  const [selectedExams, setSelectedExams] = useState<string[]>([]);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const report = await analyzeSymptoms(symptoms, vitals, patient.history, currentMeds);
      setAiReport(report);
      setSelectedExams(report.recommendedExams.map(e => e.id));
      setStep(3);
    } catch (error) {
      console.error("AI Analysis failed:", error);
      alert("AI分析失败，请稍后重试。");
    } finally {
      setLoading(false);
    }
  };

  const handleFinalize = async () => {
    setLoading(true);
    try {
      const rx = await generatePrescription(aiReport?.summary || symptoms, patient, currentMeds);
      setPrescription(rx);
      setStep(4);
    } catch (error) {
      console.error("Prescription generation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const StepIndicator = () => (
    <div className="flex items-center justify-center space-x-4 mb-10">
      {[1, 2, 3, 4].map((s) => (
        <React.Fragment key={s}>
          <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all ${
            step === s ? 'border-blue-600 bg-blue-600 text-white' : 
            step > s ? 'border-green-500 bg-green-500 text-white' : 'border-slate-200 text-slate-400'
          }`}>
            {step > s ? <CheckCircle2 size={16} /> : s}
          </div>
          {s < 4 && <div className={`w-12 h-0.5 ${step > s ? 'bg-green-500' : 'bg-slate-200'}`} />}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={onClose} className="mb-6 flex items-center space-x-2 text-slate-500 hover:text-slate-800 transition-colors">
        <ArrowLeft size={18} />
        <span>取消问诊</span>
      </button>

      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl shadow-slate-200/50">
        <StepIndicator />

        {/* Step 1: Vitals & Current Meds */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">采集基础体征与用药</h3>
            <p className="text-slate-500 mb-8">请核对患者的基本指标与目前服用的药物。</p>
            
            <div className="grid grid-cols-2 gap-6 mb-8">
              <VitalInput icon={Heart} label="血压 (mmHg)" value={vitals.bloodPressure} onChange={(v: string) => setVitals({...vitals, bloodPressure: v})} placeholder="120/80" />
              <VitalInput icon={Activity} label="心率 (bpm)" value={vitals.heartRate.toString()} onChange={(v: string) => setVitals({...vitals, heartRate: parseInt(v) || 0})} placeholder="75" />
              <VitalInput icon={Thermometer} label="体温 (°C)" value={vitals.temperature.toString()} onChange={(v: string) => setVitals({...vitals, temperature: parseFloat(v) || 0})} placeholder="36.6" />
              <VitalInput icon={Weight} label="体重 (kg)" value={vitals.weight.toString()} onChange={(v: string) => setVitals({...vitals, weight: parseFloat(v) || 0})} placeholder="70" />
            </div>

            <div className="mb-8 p-6 bg-blue-50/50 rounded-2xl border border-blue-100">
              <h4 className="text-sm font-bold text-blue-900 mb-4 flex items-center space-x-2">
                <Pill size={16} />
                <span>核对当前用药 (来自档案)</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {currentMeds.length > 0 ? (
                  currentMeds.map((med, idx) => (
                    <span key={idx} className="bg-white border border-blue-200 text-blue-700 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center space-x-2">
                      <span>{med}</span>
                      <button onClick={() => setCurrentMeds(currentMeds.filter((_, i) => i !== idx))} className="text-blue-300 hover:text-rose-500 transition-colors">×</button>
                    </span>
                  ))
                ) : (
                  <span className="text-slate-400 text-sm italic">档案中无用药记录</span>
                )}
                <button 
                  onClick={() => {
                    const m = prompt("请输入药物名称");
                    if (m) setCurrentMeds([...currentMeds, m]);
                  }}
                  className="px-3 py-1.5 border border-dashed border-blue-300 text-blue-500 rounded-lg text-sm hover:bg-blue-100 transition-colors"
                >
                  + 添加临时用药
                </button>
              </div>
            </div>
            
            <button 
              onClick={() => setStep(2)}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all flex items-center justify-center space-x-2"
            >
              <span>下一步：症状描述</span>
              <ChevronRight size={20} />
            </button>
          </div>
        )}

        {/* Step 2: Symptoms */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">症状描述与主诉</h3>
            <p className="text-slate-500 mb-8">请详细描述患者目前的症状，AI将结合病史和当前用药进行分析。</p>
            
            <textarea 
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="描述症状，例如：患者服用氨氯地平后出现轻微下肢水肿，伴有间歇性咳嗽..."
              className="w-full h-48 p-6 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-500 focus:ring-0 transition-all mb-8 text-lg text-slate-700 placeholder:text-slate-400"
            />
            
            <div className="flex space-x-4">
              <button onClick={() => setStep(1)} className="flex-1 border-2 border-slate-200 text-slate-600 py-4 rounded-2xl font-bold hover:bg-slate-50 transition-all">上一步</button>
              <button 
                disabled={!symptoms || loading}
                onClick={handleAnalyze}
                className="flex-[2] bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center space-x-2 disabled:bg-slate-300"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Zap size={20} />}
                <span>AI 智能分析 (包含用药评估)</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 3: AI Analysis */}
        {step === 3 && aiReport && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><Zap size={24} /></div>
              <h3 className="text-2xl font-bold text-slate-800">AI 临床分析报告</h3>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div className="space-y-6">
                <section>
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">病情与用药评估</h4>
                  <div className="bg-slate-50 p-4 rounded-xl text-slate-700 leading-relaxed border border-slate-100 text-sm">
                    {aiReport.summary}
                  </div>
                </section>
                <section>
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">疑似诊断</h4>
                  <div className="flex flex-wrap gap-2">
                    {aiReport.possibleConditions.map((c, i) => (
                      <span key={i} className="bg-orange-50 text-orange-700 border border-orange-100 px-3 py-1.5 rounded-lg text-sm font-medium">{c}</span>
                    ))}
                  </div>
                </section>
              </div>

              <section>
                <div className="flex justify-between items-end mb-2">
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">建议检查项目</h4>
                  <span className="text-xs text-slate-500">已选 {selectedExams.length} 项</span>
                </div>
                <div className="space-y-3">
                  {aiReport.recommendedExams.map((exam) => {
                    const isSelected = selectedExams.includes(exam.id);
                    return (
                      <div 
                        key={exam.id} 
                        onClick={() => setSelectedExams(prev => prev.includes(exam.id) ? prev.filter(id => id !== exam.id) : [...prev, exam.id])}
                        className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start space-x-3 ${isSelected ? 'border-blue-500 bg-blue-50/50' : 'border-slate-100 hover:border-blue-200 bg-white'}`}
                      >
                        <div className={`mt-1 ${isSelected ? 'text-blue-600' : 'text-slate-300'}`}>
                          {isSelected ? <CheckSquare size={20} /> : <Square size={20} />}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className={`font-bold text-sm ${isSelected ? 'text-blue-900' : 'text-slate-800'}`}>{exam.name}</span>
                            <span className="text-[9px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-bold uppercase">{exam.category}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 leading-tight italic">{exam.reason}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            <div className="flex space-x-4">
              <button onClick={() => setStep(2)} className="flex-1 border-2 border-slate-200 text-slate-600 py-4 rounded-2xl font-bold hover:bg-slate-50 transition-all">修改主诉</button>
              <button onClick={handleFinalize} className="flex-[2] bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all flex items-center justify-center space-x-2">
                <span>生成最终结论与处方</span>
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Final Report */}
        {step === 4 && (
          <div className="animate-in fade-in zoom-in duration-500">
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 mb-8 flex items-center space-x-4">
              <div className="bg-emerald-500 text-white p-2 rounded-full"><CheckCircle2 size={32} /></div>
              <div>
                <h4 className="text-lg font-bold text-emerald-900">问诊已结案</h4>
                <p className="text-emerald-700 text-sm">已综合当前用药、既往史及症状生成电子病历。</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="flex items-center space-x-2 mb-4 text-slate-800"><FileText size={20} /><h4 className="font-bold">诊断与分析</h4></div>
                <div className="prose prose-sm text-slate-600 text-sm">{aiReport?.summary}</div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="flex items-center space-x-2 mb-4 text-slate-800"><FlaskConical size={20} /><h4 className="font-bold">开具检查 ({selectedExams.length})</h4></div>
                <div className="space-y-2">
                  {aiReport?.recommendedExams.filter(e => selectedExams.includes(e.id)).map(e => (
                    <div key={e.id} className="flex items-center space-x-2 text-sm text-slate-600 bg-slate-50 p-2 rounded-lg"><CheckCircle2 size={14} className="text-emerald-500" /><span>{e.name}</span></div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 mb-8">
              <h4 className="font-bold text-blue-900 mb-4 flex items-center space-x-2"><FileText size={20} /><span>建议处方 (已核对药物相互作用)</span></h4>
              <div className="bg-white rounded-xl p-4 text-slate-700 text-sm font-mono whitespace-pre-wrap leading-relaxed shadow-sm">
                {prescription || "正在生成处方..."}
              </div>
            </div>

            <button onClick={onClose} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all">存档并退出</button>
          </div>
        )}
      </div>
    </div>
  );
};

const VitalInput = ({ icon: Icon, label, value, onChange, placeholder }: any) => (
  <div className="space-y-1.5">
    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
      <Icon size={12} /><span>{label}</span>
    </label>
    <input 
      type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-blue-500 focus:ring-0 transition-all font-semibold text-slate-700"
    />
  </div>
);

export default ConsultationView;

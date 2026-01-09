
import React, { useState } from 'react';
import { Patient } from '../types';
import { 
  ArrowLeft, 
  Pill, 
  History, 
  TrendingUp, 
  Calendar, 
  Plus, 
  Trash2,
  AlertCircle
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface PatientDetailsProps {
  patient: Patient;
  onClose: () => void;
  onStartConsultation: () => void;
}

const PatientDetails: React.FC<PatientDetailsProps> = ({ patient, onClose, onStartConsultation }) => {
  // State to track which data series are currently hidden
  const [hiddenSeries, setHiddenSeries] = useState<string[]>([]);

  // Toggle visibility of a series when its legend item is clicked
  const handleLegendClick = (props: any) => {
    const { dataKey } = props;
    setHiddenSeries((prev) =>
      prev.includes(dataKey)
        ? prev.filter((item) => item !== dataKey)
        : [...prev, dataKey]
    );
  };

  // Helper to calculate opacity for legend items
  const getLegendOpacity = (dataKey: string) => (hiddenSeries.includes(dataKey) ? 0.4 : 1);

  return (
    <div className="animate-in fade-in duration-500">
      <button onClick={onClose} className="mb-6 flex items-center space-x-2 text-slate-500 hover:text-slate-800 transition-colors">
        <ArrowLeft size={18} />
        <span>返回患者列表</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Info & Meds */}
        <div className="lg:col-span-1 space-y-6">
          {/* Basic Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl font-bold">
                {patient.name[0]}
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">{patient.name}</h3>
                <p className="text-slate-500">{patient.gender === 'male' ? '男' : '女'} · {patient.age}岁</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">身份证号</span>
                <span className="text-slate-700 font-medium">{patient.idNumber}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">联系电话</span>
                <span className="text-slate-700 font-medium">138****8888</span>
              </div>
            </div>
            <button 
              onClick={onStartConsultation}
              className="w-full mt-6 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center space-x-2"
            >
              <Plus size={18} />
              <span>发起新问诊</span>
            </button>
          </div>

          {/* Medication List */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h4 className="font-bold text-slate-800 flex items-center space-x-2">
                <Pill size={20} className="text-blue-500" />
                <span>当前用药</span>
              </h4>
              <button className="p-1.5 bg-slate-50 text-slate-400 rounded-lg hover:text-blue-600">
                <Plus size={16} />
              </button>
            </div>
            <div className="space-y-3">
              {patient.medications.length > 0 ? (
                patient.medications.map(med => (
                  <div key={med.id} className="p-3 bg-slate-50 rounded-2xl group relative">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{med.name}</p>
                        <p className="text-xs text-slate-500">{med.dosage} · {med.frequency}</p>
                      </div>
                      <button className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-rose-500 transition-all">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-400 text-sm italic">
                  目前没有正在服用的药物
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Trends & History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Trends Chart */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h4 className="font-bold text-slate-800 mb-6 flex items-center space-x-2">
              <TrendingUp size={20} className="text-blue-500" />
              <span>健康趋势跟踪 (点击图例切换显示)</span>
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={patient.vitalHistory}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="timestamp" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#94a3b8', fontSize: 10}} 
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend 
                    onClick={handleLegendClick}
                    wrapperStyle={{ cursor: 'pointer', userSelect: 'none', paddingTop: '10px' }}
                    formatter={(value, entry: any) => (
                      <span style={{ opacity: getLegendOpacity(entry.dataKey), fontWeight: 500, fontSize: '12px' }}>
                        {value}
                      </span>
                    )}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="bloodPressure" 
                    name="血压" 
                    stroke="#3b82f6" 
                    strokeWidth={3} 
                    dot={{r: 4, strokeWidth: 2}} 
                    hide={hiddenSeries.includes('bloodPressure')}
                    animationDuration={300}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="heartRate" 
                    name="心率" 
                    stroke="#f43f5e" 
                    strokeWidth={2} 
                    dot={{r: 4}} 
                    hide={hiddenSeries.includes('heartRate')}
                    animationDuration={300}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="temperature" 
                    name="体温" 
                    stroke="#eab308" 
                    strokeWidth={2} 
                    dot={{r: 4}} 
                    hide={hiddenSeries.includes('temperature')}
                    animationDuration={300}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <VitalSummary label="平均血压" value="122/82" status="正常" color="text-blue-600" />
            <VitalSummary label="静息心率" value="74 bpm" status="良好" color="text-rose-600" />
            <VitalSummary label="平均体温" value="36.5 °C" status="正常" color="text-yellow-600" />
            <VitalSummary label="体重变化" value="-2.1 kg" status="下降" color="text-emerald-600" />
          </div>

          {/* Recent Consultation History */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h4 className="font-bold text-slate-800 mb-4 flex items-center space-x-2">
              <History size={20} className="text-blue-500" />
              <span>问诊历史记录</span>
            </h4>
            <div className="divide-y divide-slate-100">
              {[1, 2].map(i => (
                <div key={i} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center space-x-2">
                      <Calendar size={14} className="text-slate-400" />
                      <span className="text-sm font-medium text-slate-800">2023-11-{20-i}</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded">已结案</span>
                  </div>
                  <p className="text-sm text-slate-600 line-clamp-2">
                    主诉：{i === 1 ? '持续性头痛三日，伴有恶心感。' : '常规术后复查，伤口愈合良好。'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const VitalSummary = ({ label, value, status, color }: any) => (
  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{label}</p>
    <p className={`text-lg font-bold ${color}`}>{value}</p>
    <p className="text-[10px] text-slate-500 mt-1 flex items-center space-x-1">
      <AlertCircle size={10} />
      <span>状态: {status}</span>
    </p>
  </div>
);

export default PatientDetails;

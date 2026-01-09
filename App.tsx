
import React, { useState } from 'react';
import { 
  Activity, 
  Users, 
  ClipboardList, 
  Settings, 
  PlusCircle, 
  Search,
  Stethoscope,
  Calendar
} from 'lucide-react';
import { Patient } from './types';
import ConsultationView from './components/ConsultationView';
import Dashboard from './components/Dashboard';
import PatientDetails from './components/PatientDetails';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'patients' | 'consultations'>('dashboard');
  const [currentPatient, setCurrentPatient] = useState<Patient | null>(null);
  const [isNewConsultation, setIsNewConsultation] = useState(false);
  const [isViewingPatient, setIsViewingPatient] = useState(false);

  // Mock initial data with history
  const [patients, setPatients] = useState<Patient[]>([
    { 
      id: '1', 
      name: '张三', 
      age: 45, 
      gender: 'male', 
      idNumber: '11010119780101XXXX', 
      history: ['高血压', '过敏性鼻炎'],
      medications: [
        { id: 'm1', name: '氨氯地平', dosage: '5mg', frequency: '1次/日', startDate: '2023-01-10', status: 'active' },
        { id: 'm2', name: '氯雷他定', dosage: '10mg', frequency: '按需服用', startDate: '2023-05-20', status: 'active' }
      ],
      vitalHistory: [
        { timestamp: '10-01', bloodPressure: '145/95', heartRate: 82, temperature: 36.5, weight: 75 },
        { timestamp: '10-15', bloodPressure: '140/90', heartRate: 80, temperature: 36.6, weight: 74.5 },
        { timestamp: '11-01', bloodPressure: '135/88', heartRate: 78, temperature: 36.4, weight: 74 },
        { timestamp: '11-10', bloodPressure: '130/85', heartRate: 76, temperature: 36.7, weight: 73.8 },
        { timestamp: '11-20', bloodPressure: '128/82', heartRate: 75, temperature: 36.5, weight: 73.5 }
      ]
    },
    { 
      id: '2', 
      name: '李四', 
      age: 29, 
      gender: 'female', 
      idNumber: '31010119940505XXXX', 
      history: ['哮喘'],
      medications: [
        { id: 'm3', name: '沙丁胺醇吸入剂', dosage: '100mcg', frequency: '按需', startDate: '2022-11-15', status: 'active' }
      ],
      vitalHistory: [
        { timestamp: '11-01', bloodPressure: '110/70', heartRate: 72, temperature: 36.8, weight: 58 },
        { timestamp: '11-15', bloodPressure: '112/72', heartRate: 70, temperature: 36.7, weight: 58.2 }
      ]
    },
  ]);

  const handleStartConsultation = (patient: Patient) => {
    setCurrentPatient(patient);
    setIsNewConsultation(true);
    setIsViewingPatient(false);
  };

  const handleViewPatient = (patient: Patient) => {
    setCurrentPatient(patient);
    setIsViewingPatient(true);
    setIsNewConsultation(false);
  };

  const SidebarItem = ({ icon: Icon, label, id }: { icon: any, label: string, id: any }) => (
    <button
      onClick={() => { 
        setActiveTab(id); 
        setIsNewConsultation(false); 
        setIsViewingPatient(false); 
      }}
      className={`flex items-center space-x-3 w-full p-3 rounded-lg transition-all ${
        activeTab === id && !isNewConsultation && !isViewingPatient
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
          : 'text-slate-500 hover:bg-slate-100'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-50">
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col p-4">
        <div className="flex items-center space-x-2 mb-10 px-2">
          <div className="bg-blue-600 p-2 rounded-xl text-white">
            <Stethoscope size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">MediGenius AI</h1>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem icon={Activity} label="控制面板" id="dashboard" />
          <SidebarItem icon={Users} label="患者管理" id="patients" />
          <SidebarItem icon={ClipboardList} label="历史问诊" id="consultations" />
        </nav>

        <div className="pt-4 border-t border-slate-100">
          <SidebarItem icon={Settings} label="系统设置" id="settings" />
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-slate-700">
            {isNewConsultation ? '新建智能问诊' : 
             isViewingPatient ? '患者全生命周期看板' :
             activeTab === 'dashboard' ? '欢迎回来, 陈医生' : 
             activeTab === 'patients' ? '患者档案' : '问诊记录'}
          </h2>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="搜索患者/记录..." 
                className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm focus:ring-2 focus:ring-blue-500 transition-all w-64"
              />
            </div>
            <button className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">C</button>
          </div>
        </header>

        <div className="p-8">
          {isNewConsultation && currentPatient ? (
            <ConsultationView 
              patient={currentPatient} 
              onClose={() => setIsNewConsultation(false)} 
            />
          ) : isViewingPatient && currentPatient ? (
            <PatientDetails 
              patient={currentPatient} 
              onClose={() => setIsViewingPatient(false)}
              onStartConsultation={() => handleStartConsultation(currentPatient)}
            />
          ) : (
            <>
              {activeTab === 'dashboard' && <Dashboard onStartConsultation={handleStartConsultation} patients={patients} />}
              {activeTab === 'patients' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-2xl font-bold text-slate-800">所有患者</h3>
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700 transition-colors">
                      <PlusCircle size={18} />
                      <span>登记新患者</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {patients.map(p => (
                      <div key={p.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
                        <div className="flex justify-between items-start mb-4">
                          <div className="cursor-pointer" onClick={() => handleViewPatient(p)}>
                            <h4 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{p.name}</h4>
                            <p className="text-sm text-slate-500">{p.gender === 'male' ? '男' : '女'} · {p.age}岁</p>
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-500 px-2 py-1 rounded">ID: {p.id}</span>
                        </div>
                        <div className="mb-6">
                          <p className="text-xs font-semibold text-slate-400 uppercase mb-2">过往病史</p>
                          <div className="flex flex-wrap gap-2">
                            {p.history.map((h, i) => (
                              <span key={i} className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-md">{h}</span>
                            ))}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                           <button 
                            onClick={() => handleViewPatient(p)}
                            className="flex-1 py-2 border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
                          >
                            详情看板
                          </button>
                          <button 
                            onClick={() => handleStartConsultation(p)}
                            className="flex-1 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1"
                          >
                            <Activity size={14} />
                            <span>开始问诊</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {activeTab === 'consultations' && (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">日期</th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">患者</th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">主要症状</th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">状态</th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-sm text-slate-500">2023-11-20 10:30</td>
                        <td className="px-6 py-4 text-sm font-medium text-slate-800">张三</td>
                        <td className="px-6 py-4 text-sm text-slate-600">持续性胸闷，乏力</td>
                        <td className="px-6 py-4">
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">已完成</span>
                        </td>
                        <td className="px-6 py-4 text-sm"><button className="text-blue-600 hover:underline">查看详情</button></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;

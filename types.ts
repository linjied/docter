
export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
  status: 'active' | 'discontinued';
}

export interface VitalRecord extends Vitals {
  timestamp: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female';
  idNumber: string;
  history: string[];
  medications: Medication[];
  vitalHistory: VitalRecord[];
}

export interface Vitals {
  bloodPressure: string;
  heartRate: number;
  temperature: number;
  weight: number;
}

export interface Consultation {
  id: string;
  patientId: string;
  symptoms: string;
  vitals: Vitals;
  currentMedications: string[];
  aiAnalysis?: string;
  suggestedExams: ExamItem[];
  diagnosis?: string;
  prescription?: string;
  status: 'draft' | 'completed';
  createdAt: string;
}

export interface ExamItem {
  id: string;
  name: string;
  category: string;
  reason: string;
}

export interface AIReport {
  summary: string;
  possibleConditions: string[];
  recommendedExams: ExamItem[];
  advice: string;
}

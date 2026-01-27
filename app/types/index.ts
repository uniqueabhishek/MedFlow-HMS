// Type definitions for the appointment system

export interface Patient {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  age?: number | null;
  gender?: string | null;
  address?: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

export interface Casepaper {
  id: string;
  patientId: string;
  clinicId: string;
  complaint?: string | null;
  visitType: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

export interface Appointment {
  id: string;
  date: Date;
  notes?: string | null;
  status: 'SCHEDULED' | 'WAITING' | 'COMPLETED' | 'CANCELLED';
  type: 'CONSULTATION' | 'FOLLOWUP' | 'GENERAL_CHECKUP' | 'EMERGENCY';
  doctor?: string | null;
  casepaperId: string;
  patientId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

export interface AppointmentWithPatient extends Appointment {
  patient: Patient;
}

// UI-specific types
export interface AppointmentListItem {
  id: string;
  time: string;
  name: string;
  type: string;
  doctor: string;
  status: string;
  date: Date;
}

export interface PrefilledPatient {
  name: string;
  id?: string;
}

export interface EditingAppointment {
  id: string;
  date: Date;
  patientName?: string;
}

// Lightweight patient data for search results (without timestamps)
export interface PatientSearchData {
  id: string;
  name: string;
  phone: string;
  gender: string;
  age: number;
  email: string;
}

// Lightweight casepaper data for search results
export interface CasepaperSearchData {
  id: string;
  complaint: string | null;
  createdAt: Date;
}

export interface PatientSearchResult {
  patient: PatientSearchData;
  casepapers?: CasepaperSearchData[];
}

export interface RegistrationData {
  casepaperId: string;
  patientId: string;
  patientName: string;
  isNewPatient: boolean;
  isExisting: boolean;
  appointmentDate?: string;
  appointmentTime?: string;
  doctor?: string;
  appointmentType?: string;
}

export type SearchStatus = 'idle' | 'searching' | 'found' | 'multiple-found' | 'not-found';

export interface AppointmentCounts {
  total: number;
  waiting: number;
  completed: number;
}

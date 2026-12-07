export type UserRole = 'admin' | 'doctor' | 'patient';
export type AppointmentStatus = 'Scheduled' | 'Completed' | 'Cancelled';
export type PaymentStatus = 'Pending' | 'Paid';

export interface HospitalLocation {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  isActive: boolean;
  doctorCount?: number;
  appointmentCount?: number;
}

export interface CreateLocationPayload {
  name: string;
  city: string;
  address: string;
  phone?: string;
  isActive?: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  doctorId: string | null;
  patientId: string | null;
  doctorProfile?: {
    id: string;
    specialization: string;
    phone: string;
    fee: number;
    locationId?: string | null;
    locationName?: string | null;
    workingDays?: string[];
  } | null;
  patientProfile?: {
    id: string;
    age: number;
    gender: string;
    phone: string;
    bloodGroup: string;
  } | null;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: 'patient' | 'doctor';
  phone?: string;
  age?: number;
  gender?: string;
  bloodGroup?: string;
  specialization?: string;
  fee?: number;
  locationId?: string;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  age?: number;
  gender?: string;
  bloodGroup?: string;
  specialization?: string;
  fee?: number;
  locationId?: string | null;
}

export interface Doctor {
  id: string;
  userId: string;
  name: string;
  email: string;
  specialization: string;
  phone: string;
  fee: number;
  locationId: string | null;
  locationName: string | null;
  locationCity: string | null;
  workingDays: string[];
  startTime: string;
  endTime: string;
}

export interface CreateDoctorPayload {
  name: string;
  email: string;
  password?: string;
  specialization: string;
  phone: string;
  fee: number;
  locationId?: string | null;
}

export interface DoctorLeave {
  id: string;
  doctorId: string;
  date: string;
  reason: string;
}

export interface DoctorScheduleResponse {
  doctor: Doctor;
  leaves: DoctorLeave[];
}

export interface Patient {
  id: string;
  userId: string;
  name: string;
  email: string;
  age: number;
  gender: string;
  phone: string;
  bloodGroup: string;
}

export interface CreatePatientPayload {
  name: string;
  email: string;
  password?: string;
  age: number;
  gender?: string;
  phone: string;
  bloodGroup?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  doctorEmail: string;
  doctorSpecialization: string;
  doctorFee: number;
  locationId: string | null;
  locationName: string | null;
  locationCity: string | null;
  date: string;
  timeSlot: string;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  paidAt: string | null;
  hasPrescription: boolean;
  notes?: string;
}

export interface AvailabilityResponse {
  available: boolean;
  reason: string | null;
  isLeaveDay: boolean;
  isWorkingDay: boolean;
  weekday: string;
  workingDays: string[];
  bookedSlots: string[];
  allSlots: string[];
}

export interface CreateAppointmentPayload {
  patientId?: string;
  doctorId: string;
  locationId?: string;
  date: string;
  timeSlot: string;
  notes?: string;
}

export interface MedicationItem {
  name: string;
  dosage: string;
  duration: string;
}

export interface Prescription {
  id: string;
  appointmentId: string;
  diagnosis: string;
  medications: MedicationItem[];
  advice?: string | null;
  followUpDate?: string | null;
  patientName?: string;
  doctorName?: string;
  doctorSpecialization?: string;
  locationName?: string | null;
  appointmentDate?: string;
  timeSlot?: string;
  createdAt?: string;
}

export interface BranchStat {
  id: string;
  name: string;
  city: string;
  isActive: boolean;
  doctorCount: number;
  appointmentCount: number;
}

export interface DashboardStats {
  totalDoctors: number;
  totalPatients: number;
  totalAppointments: number;
  scheduledAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalLocations: number;
  totalRevenuePaid: number;
  pendingPayments: number;
  branchStats: BranchStat[];
}

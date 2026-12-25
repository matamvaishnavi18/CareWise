export type ViewRoute =
  | 'overview'
  | 'doctors'
  | 'booking'
  | 'medicines'
  | 'reports'
  | 'prescriptions';

export type Specialty =
  | 'Cardiology'
  | 'General Physician'
  | 'Dermatology'
  | 'Pediatrics'
  | 'Orthopedics'
  | 'Neurology'
  | 'Endocrinology'
  | 'ENT';

export type QueueLevel = 'low' | 'moderate' | 'busy';

export type ConsultMode = 'in-clinic' | 'video';

export interface DoctorSlot {
  id: string;
  time: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  queueLevel: QueueLevel;
  estWaitMin: number;
  spotsLeft: number;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: Specialty;
  qualifications: string;
  experienceYears: number;
  clinic: string;
  area: string;
  distanceKm: number;
  fee: number;
  rating: number;
  reviewsCount: number;
  languages: string[];
  availableNow: boolean;
  nextAvailableLabel: string;
  currentWaiting: number;
  avgConsultMin: number;
  modes: ConsultMode[];
  about: string;
  education: string[];
  facilities: string[];
  clinicHours: string;
  avatarPalette: {
    bg: string;
    accent: string;
    text: string;
  };
  initials: string;
  verified: boolean;
  slots: DoctorSlot[];
  sampleReviews: {
    author: string;
    rating: number;
    date: string;
    comment: string;
  }[];
}

export interface Booking {
  id: string;
  token: string;
  otp: string;
  otpVerified?: boolean;
  doctorId: string;
  date: string; // YYYY-MM-DD
  time: string;
  mode: ConsultMode;
  status: 'active' | 'checked-in' | 'your-turn' | 'completed' | 'cancelled' | 'missed';
  currentServingNum: number;
  yourQueueNum: number;
  estWaitMin: number;
  reasonTags: string[];
  notes: string;
  attachedRecordName?: string;
  createdAt: string;
}

export type TimeOfDaySlot = 'Morning' | 'Afternoon' | 'Evening' | 'Bedtime';
export type MealSlot = 'Breakfast' | 'Lunch' | 'Dinner';
export type MealRelation = 'Before' | 'After';

export type MedicineStatus = 'pending' | 'taken' | 'snoozed' | 'skipped';

export interface Medicine {
  id: string;
  name: string;
  dosage: string;
  form: 'Tablet' | 'Capsule' | 'Syrup' | 'Drops' | 'Inhaler' | 'Injection';
  timeOfDay: TimeOfDaySlot;
  scheduledTime: string; // e.g., "08:00 AM"
  time24?: string; // e.g., "08:00" for live clock alerts
  mealSlot: MealSlot;
  mealRelation: MealRelation;
  instruction: 'Before meal' | 'After meal' | 'With meal' | 'With water' | 'Empty stomach';
  prescribedBy: string;
  purpose: string;
  remainingUnits: number;
  totalUnits: number;
  status: MedicineStatus;
  lastActionAt?: string;
  accentColor: string;
  daysLeftLabel?: string;
}

export type BiomarkerStatus = 'optimal' | 'borderline' | 'attention';

export interface Biomarker {
  id: string;
  name: string;
  category: string;
  value: number;
  unit: string;
  refMin: number;
  refMax: number;
  scaleMin: number;
  scaleMax: number;
  status: BiomarkerStatus;
  delta?: number;
  previousValue?: number;
  plainEnglish: string;
  tips: string[];
  doctorQuestion: string;
}

export interface TrendPoint {
  month: string;
  value: number;
}

export interface HealthReport {
  id: string;
  title: string;
  labName: string;
  date: string;
  fileName: string;
  overallScore: number;
  summaryHeadline: string;
  summaryBody: string;
  recommendedSpecialty?: Specialty;
  recommendedDoctorId?: string;
  biomarkers: Biomarker[];
  trends: Record<string, { label: string; unit: string; refMin: number; refMax: number; points: TrendPoint[] }>;
}

export interface PrescriptionMedicine {
  name: string;
  dosage: string;
  frequency: string;
  timeOfDay: TimeOfDaySlot;
  scheduledTime: string;
  instruction: Medicine['instruction'];
  duration: string;
}

export interface Prescription {
  id: string;
  rxNumber: string;
  doctorId?: string;
  doctorName: string;
  specialty: Specialty | string;
  clinic: string;
  date: string;
  diagnosis: string;
  status: 'active' | 'completed' | 'refill-soon';
  notes: string;
  followUpDate?: string;
  verified: boolean;
  fileName?: string;
  previewDataUrl?: string;
  medicines: PrescriptionMedicine[];
}

export interface PatientProfile {
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  allergies: string[];
  emergencyContactName: string;
  emergencyContactPhone: string;
  location: string;
  memberId: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timeLabel: string;
  type: 'queue' | 'medicine' | 'report' | 'rx';
  read: boolean;
  targetView?: ViewRoute;
}

export interface AuthUser {
  id: string;
  name: string;
  age?: number;
  email: string;
  phone: string;
  passwordHash: string;
  createdAt: string;
  memberId: string;
}

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  tone: 'success' | 'info' | 'warning' | 'danger';
  actionLabel?: string;
  onAction?: () => void;
}

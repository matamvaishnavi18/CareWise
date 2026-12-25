import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  SEED_BOOKINGS,
  SEED_DOCTORS,
  SEED_MEDICINES,
  SEED_NOTIFICATIONS,
  SEED_PRESCRIPTIONS,
  SEED_PROFILE,
  SEED_REPORTS,
} from '../data/seedData';
import type {
  AuthUser,
  Booking,
  Doctor,
  HealthReport,
  MealRelation,
  MealSlot,
  Medicine,
  MedicineStatus,
  NotificationItem,
  PatientProfile,
  Prescription,
  ToastItem,
  ViewRoute,
} from '../types';
import {
  buildFoodReminderText,
  generateOtp,
  getTimeOfDayFrom24,
  hashPassword,
  loadFromStorage,
  makeId,
  saveToStorage,
  scrollToSection,
  sendBrowserNotification,
} from '../utils/storage';

const STORAGE_KEYS = {
  users: 'pulseslot_v1_users',
  session: 'pulseslot_v2_remembered_session',
  bookings: 'pulseslot_v2_bookings',
  medicines: 'pulseslot_v2_medicines',
  reports: 'pulseslot_v1_reports',
  prescriptions: 'pulseslot_v1_prescriptions',
  profile: 'pulseslot_v1_profile',
  notifications: 'pulseslot_v1_notifications',
  missedCount: 'pulseslot_v2_missed_count',
};

interface AuthCredentialsInput {
  name: string;
  age: number;
  email: string;
  password: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface NewBookingInput {
  doctorId: string;
  date: string;
  time: string;
  crowdLevel: 'low' | 'moderate' | 'busy';
}

interface NewMedicineInput {
  name: string;
  dosage: string;
  form: Medicine['form'];
  timeOfDay: Medicine['timeOfDay'];
  scheduledTime: string;
  time24: string;
  mealSlot: MealSlot;
  mealRelation: MealRelation;
  instruction: Medicine['instruction'];
  prescribedBy: string;
  purpose: string;
  remainingUnits: number;
  totalUnits: number;
  accentColor: string;
}

interface AppContextValue {
  currentUser: AuthUser | null;
  signIn: (input: AuthCredentialsInput) => Promise<AuthResult>;
  signUp: (input: AuthCredentialsInput) => Promise<AuthResult>;
  signInWithGoogle: () => void;
  signOut: () => void;
  activeView: ViewRoute;
  setActiveView: (view: ViewRoute) => void;
  navigateToSection: (view: ViewRoute) => void;
  doctors: Doctor[];
  bookings: Booking[];
  medicines: Medicine[];
  reports: HealthReport[];
  prescriptions: Prescription[];
  profile: PatientProfile;
  notifications: NotificationItem[];
  toasts: ToastItem[];
  missedAppointmentsCount: number;
  isBookingRestricted: boolean;
  selectedDoctorId: string | null;
  setSelectedDoctorId: (id: string | null) => void;
  bookingPreselect: { doctorId?: string; time?: string } | null;
  startBookingForDoctor: (doctorId: string, time?: string) => void;
  clearBookingPreselect: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  otpModalBooking: Booking | null;
  setOtpModalBooking: (booking: Booking | null) => void;

  // Actions
  createBooking: (input: NewBookingInput) => Booking | null;
  verifyBookingOtp: (bookingId: string, otpInput: string) => AuthResult;
  cancelBooking: (bookingId: string) => void;
  advanceQueue: (bookingId: string) => void;
  checkInBooking: (bookingId: string) => void;
  markBookingMissed: (bookingId?: string) => void;
  resetMissedAppointments: () => void;
  triggerAppointmentReminders: (booking?: Booking) => void;
  setMedicineStatus: (medicineId: string, status: MedicineStatus) => void;
  addMedicine: (input: NewMedicineInput) => void;
  deleteMedicine: (medicineId: string) => void;
  refillMedicine: (medicineId: string) => void;
  triggerMedicineAlert: (med: Medicine) => void;
  addReport: (report: HealthReport) => void;
  addPrescription: (rx: Prescription) => void;
  deletePrescription: (rxId: string) => void;
  syncPrescriptionToReminders: (rx: Prescription) => number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  getDoctorById: (id: string) => Doctor | undefined;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function parse12HourToDateToday(timeStr: string): Date | null {
  const m = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return null;
  let hour = Number(m[1]);
  const minute = Number(m[2]);
  const period = m[3].toUpperCase();
  if (period === 'PM' && hour !== 12) hour += 12;
  if (period === 'AM' && hour === 12) hour = 0;
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<AuthUser[]>(() =>
    loadFromStorage<AuthUser[]>(STORAGE_KEYS.users, [])
  );
  // Always start on the intro clip + Login / Sign Up page on load
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      window.localStorage.removeItem('pulseslot_v1_session');
      window.localStorage.removeItem(STORAGE_KEYS.session);
    } catch {
      // ignore
    }
    return null;
  });

  const [activeView, setActiveView] = useState<ViewRoute>('overview');
  const [doctors] = useState<Doctor[]>(SEED_DOCTORS);

  const [bookings, setBookings] = useState<Booking[]>(() =>
    loadFromStorage(STORAGE_KEYS.bookings, SEED_BOOKINGS)
  );
  const [missedAppointmentsCount, setMissedAppointmentsCount] = useState<number>(() =>
    loadFromStorage<number>(
      STORAGE_KEYS.missedCount,
      SEED_BOOKINGS.filter((b) => b.status === 'missed').length
    )
  );
  const [medicines, setMedicines] = useState<Medicine[]>(() =>
    loadFromStorage(STORAGE_KEYS.medicines, SEED_MEDICINES)
  );
  const [reports, setReports] = useState<HealthReport[]>(() =>
    loadFromStorage(STORAGE_KEYS.reports, SEED_REPORTS)
  );
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(() =>
    loadFromStorage(STORAGE_KEYS.prescriptions, SEED_PRESCRIPTIONS)
  );
  const [profile, setProfile] = useState<PatientProfile>(() =>
    loadFromStorage(STORAGE_KEYS.profile, SEED_PROFILE)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.notifications, SEED_NOTIFICATIONS)
  );

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [bookingPreselect, setBookingPreselect] = useState<{ doctorId?: string; time?: string } | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [otpModalBooking, setOtpModalBooking] = useState<Booking | null>(null);

  const firedAlertsRef = useRef<Set<string>>(new Set());

  const isBookingRestricted = missedAppointmentsCount > 5;

  useEffect(() => saveToStorage(STORAGE_KEYS.users, users), [users]);
  useEffect(() => saveToStorage(STORAGE_KEYS.bookings, bookings), [bookings]);
  useEffect(() => saveToStorage(STORAGE_KEYS.missedCount, missedAppointmentsCount), [missedAppointmentsCount]);
  useEffect(() => saveToStorage(STORAGE_KEYS.medicines, medicines), [medicines]);
  useEffect(() => saveToStorage(STORAGE_KEYS.reports, reports), [reports]);
  useEffect(() => saveToStorage(STORAGE_KEYS.prescriptions, prescriptions), [prescriptions]);
  useEffect(() => saveToStorage(STORAGE_KEYS.profile, profile), [profile]);
  useEffect(() => saveToStorage(STORAGE_KEYS.notifications, notifications), [notifications]);

  // Global Cmd/Ctrl+K search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setSelectedDoctorId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5500);
  }, []);

  const pushNotification = useCallback((item: Omit<NotificationItem, 'id' | 'read'>) => {
    setNotifications((prev) => [
      { ...item, id: makeId('notif'), read: false },
      ...prev.slice(0, 14),
    ]);
  }, []);

  const navigateToSection = useCallback((view: ViewRoute) => {
    setActiveView(view);
    scrollToSection(view);
  }, []);

  const getDoctorById = useCallback(
    (id: string) => doctors.find((d) => d.id === id),
    [doctors]
  );

  const startBookingForDoctor = useCallback((doctorId: string, time?: string) => {
    setBookingPreselect({ doctorId, time });
    setSelectedDoctorId(null);
    setActiveView('booking');
    scrollToSection('booking');
  }, []);

  const clearBookingPreselect = useCallback(() => {
    setBookingPreselect(null);
  }, []);

  const triggerMedicineAlert = useCallback(
    (med: Medicine) => {
      const message = buildFoodReminderText(med.name, med.mealRelation, med.mealSlot);
      pushToast({
        title: `Medicine Time · ${med.scheduledTime}`,
        message,
        tone: 'warning',
      });
      pushNotification({
        title: `Take ${med.name} (${med.mealRelation} ${med.mealSlot})`,
        message,
        timeLabel: 'Just now',
        type: 'medicine',
        targetView: 'medicines',
      });
      sendBrowserNotification(`Medicine Alert: ${med.name}`, message);
    },
    [pushNotification, pushToast]
  );

  const triggerAppointmentReminders = useCallback(
    (targetBooking?: Booking) => {
      const booking =
        targetBooking ??
        bookings.find((b) => b.status === 'active' || b.status === 'checked-in');
      if (!booking) {
        pushToast({
          title: 'No upcoming appointment',
          message: 'Book a slot first to preview 30 / 20 / 10-minute alerts.',
          tone: 'info',
        });
        return;
      }
      const doc = doctors.find((d) => d.id === booking.doctorId);
      const intervals = [30, 20, 10];
      intervals.forEach((mins, idx) => {
        window.setTimeout(() => {
          const msg = `${mins} min left for ${doc?.name ?? 'your doctor'} at ${booking.time}. Check your registered email for your hospital OTP.`;
          pushToast({
            title: `Appointment Reminder · ${mins} min left`,
            message: msg,
            tone: 'info',
          });
          pushNotification({
            title: `Upcoming visit in ${mins} min`,
            message: msg,
            timeLabel: 'Just now',
            type: 'queue',
            targetView: 'booking',
          });
          sendBrowserNotification(`Appointment in ${mins} min`, msg);
        }, idx * 1400);
      });
    },
    [bookings, doctors, pushNotification, pushToast]
  );

  // Live clock checker:
  // 1) Medicine reminders at exact HH:MM with meal instruction
  // 2) Appointment reminders every 10 minutes during the 30 minutes prior (30, 20, 10 min)
  useEffect(() => {
    if (!currentUser) return;
    const check = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const hhmm = `${hh}:${mm}`;
      const dayKey = now.toISOString().slice(0, 10);

      medicines.forEach((med) => {
        if (med.status !== 'pending' && med.status !== 'snoozed') return;
        if (!med.time24) return;
        const alertKey = `med:${med.id}:${dayKey}:${hhmm}`;
        if (med.time24 === hhmm && !firedAlertsRef.current.has(alertKey)) {
          firedAlertsRef.current.add(alertKey);
          triggerMedicineAlert(med);
        }
      });

      bookings.forEach((bk) => {
        if (bk.status !== 'active' && bk.status !== 'checked-in') return;
        if (bk.date !== dayKey) return;
        const apptDate = parse12HourToDateToday(bk.time);
        if (!apptDate) return;
        const diffMin = Math.round((apptDate.getTime() - now.getTime()) / 60000);
        if (diffMin === 30 || diffMin === 20 || diffMin === 10) {
          const alertKey = `appt:${bk.id}:${dayKey}:${diffMin}`;
          if (!firedAlertsRef.current.has(alertKey)) {
            firedAlertsRef.current.add(alertKey);
            const doc = doctors.find((d) => d.id === bk.doctorId);
            const msg = `${diffMin} minutes before your ${bk.time} appointment with ${doc?.name ?? 'your doctor'}. Check your registered email for your hospital OTP.`;
            pushToast({
              title: `Appointment Reminder · ${diffMin} min`,
              message: msg,
              tone: 'info',
            });
            pushNotification({
              title: `Visit in ${diffMin} min · ${doc?.name ?? 'Clinic'}`,
              message: msg,
              timeLabel: 'Just now',
              type: 'queue',
              targetView: 'booking',
            });
            sendBrowserNotification(`Appointment in ${diffMin} min`, msg);
          }
        }
      });
    };

    const interval = window.setInterval(check, 15000);
    return () => window.clearInterval(interval);
  }, [bookings, currentUser, doctors, medicines, pushNotification, pushToast, triggerMedicineAlert]);

  const requestNotificationPermission = () => {
    try {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }
    } catch {
      // ignore
    }
  };

  const signIn = useCallback(
    async (input: AuthCredentialsInput): Promise<AuthResult> => {
      const normalizedEmail = input.email.trim().toLowerCase();
      const trimmedName = input.name.trim();
      if (trimmedName.length < 2) return { ok: false, error: 'Please enter your name.' };
      if (!input.age || input.age < 1 || input.age > 120) {
        return { ok: false, error: 'Please enter a valid age.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (input.password.length < 4) {
        return { ok: false, error: 'Please enter your password (at least 4 characters).' };
      }

      const incomingHash = await hashPassword(input.password);
      const existing = users.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (existing && existing.passwordHash && existing.passwordHash !== incomingHash) {
        return { ok: false, error: 'Incorrect password for this email.' };
      }

      const activeUser: AuthUser = existing
        ? { ...existing, name: trimmedName, age: input.age }
        : {
            id: makeId('user'),
            name: trimmedName,
            age: input.age,
            email: normalizedEmail,
            phone: '',
            passwordHash: incomingHash,
            createdAt: new Date().toISOString(),
            memberId: `CS-${Math.floor(1000 + Math.random() * 8999)}`,
          };

      if (!existing) {
        setUsers((prev) => [activeUser, ...prev]);
      }

      setCurrentUser(activeUser);
      setProfile((prev) => ({
        ...prev,
        name: trimmedName,
        age: input.age,
        memberId: activeUser.memberId,
      }));
      setActiveView('overview');
      requestNotificationPermission();
      pushToast({
        title: `Welcome, ${trimmedName.split(' ')[0]}!`,
        message: 'Signed in successfully.',
        tone: 'success',
      });
      return { ok: true };
    },
    [pushToast, users]
  );

  const signUp = useCallback(
    async (input: AuthCredentialsInput): Promise<AuthResult> => {
      const normalizedEmail = input.email.trim().toLowerCase();
      const trimmedName = input.name.trim();
      if (trimmedName.length < 2) return { ok: false, error: 'Please enter your full name.' };
      if (!input.age || input.age < 1 || input.age > 120) {
        return { ok: false, error: 'Please enter a valid age.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (input.password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' };
      }
      if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, error: 'An account with this email already exists. Please log in.' };
      }

      const memberId = `CS-${Math.floor(1000 + Math.random() * 8999)}`;
      const passwordHash = await hashPassword(input.password);
      const newUser: AuthUser = {
        id: makeId('user'),
        name: trimmedName,
        age: input.age,
        email: normalizedEmail,
        phone: '',
        passwordHash,
        createdAt: new Date().toISOString(),
        memberId,
      };

      setUsers((prev) => [newUser, ...prev]);
      setCurrentUser(newUser);
      setProfile((prev) => ({
        ...prev,
        name: trimmedName,
        age: input.age,
        memberId,
      }));
      setActiveView('overview');
      requestNotificationPermission();
      pushToast({
        title: `Welcome to CareSync-AI, ${trimmedName.split(' ')[0]}!`,
        message: 'Your sign up is complete.',
        tone: 'success',
      });
      return { ok: true };
    },
    [pushToast, users]
  );

  const signInWithGoogle = useCallback(() => {
    const googleUser: AuthUser = {
      id: 'user-google-demo',
      name: 'Riya Deshmukh',
      age: 29,
      email: 'riya.deshmukh@gmail.com',
      phone: '',
      passwordHash: '',
      createdAt: new Date().toISOString(),
      memberId: 'CS-8472',
    };
    setCurrentUser(googleUser);
    setProfile((prev) => ({
      ...prev,
      name: googleUser.name,
      age: googleUser.age ?? prev.age,
      memberId: googleUser.memberId,
    }));
    setActiveView('overview');
    requestNotificationPermission();
    pushToast({
      title: 'Signed in with Google',
      message: `Logged in as ${googleUser.email}`,
      tone: 'success',
    });
  }, [pushToast]);

  const signOut = useCallback(() => {
    setCurrentUser(null);
    setSelectedDoctorId(null);
    setOtpModalBooking(null);
    setSearchOpen(false);
    pushToast({
      title: 'Signed out safely',
      message: 'See you next time!',
      tone: 'info',
    });
  }, [pushToast]);

  const createBooking = useCallback(
    (input: NewBookingInput): Booking | null => {
      if (isBookingRestricted) {
        pushToast({
          title: 'Booking restricted',
          message: 'You have missed more than 5 appointments. Slot booking is currently locked.',
          tone: 'danger',
        });
        return null;
      }

      const doctor = doctors.find((d) => d.id === input.doctorId);
      const letter = doctor ? doctor.name.replace(/^Dr\.\s+/, '').charAt(0).toUpperCase() : 'P';
      const queueNum = 12 + Math.floor(Math.random() * 14);
      const servingNum = Math.max(1, queueNum - 2);
      const otp = generateOtp();
      const userEmail = currentUser?.email || 'your registered email';

      const newBooking: Booking = {
        id: makeId('bk'),
        token: `${letter}-${String(queueNum).padStart(2, '0')}`,
        otp,
        otpVerified: false,
        doctorId: input.doctorId,
        date: input.date,
        time: input.time,
        mode: 'in-clinic',
        status: 'active',
        currentServingNum: servingNum,
        yourQueueNum: queueNum,
        estWaitMin: input.crowdLevel === 'low' ? 6 : input.crowdLevel === 'moderate' ? 14 : 24,
        reasonTags: [],
        notes: '',
        createdAt: new Date().toISOString(),
      };

      setBookings((prev) => [newBooking, ...prev]);
      setOtpModalBooking(newBooking);

      const emailMsg = `A secret 6-digit OTP has been sent to ${userEmail}. Check your email and show it at hospital reception to confirm your identity.`;
      pushToast({
        title: `Slot booked · Check email for OTP`,
        message: emailMsg,
        tone: 'success',
      });
      pushNotification({
        title: `Slot confirmed · Token #${newBooking.token}`,
        message: `Booked ${doctor?.name ?? 'doctor'} at ${input.time}. Secret OTP sent privately to ${userEmail}.`,
        timeLabel: 'Just now',
        type: 'queue',
        targetView: 'booking',
      });
      sendBrowserNotification(`Slot Confirmed · Token #${newBooking.token}`, emailMsg);
      return newBooking;
    },
    [currentUser?.email, doctors, isBookingRestricted, pushNotification, pushToast]
  );

  const verifyBookingOtp = useCallback(
    (bookingId: string, otpInput: string): AuthResult => {
      const target = bookings.find((b) => b.id === bookingId);
      if (!target) return { ok: false, error: 'Appointment not found.' };
      if (otpInput.trim() !== target.otp) {
        return { ok: false, error: 'Invalid OTP. Please check the 6-digit code sent to your email.' };
      }

      const updated: Booking = { ...target, status: 'checked-in', otpVerified: true };
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
      setOtpModalBooking((prev) => (prev?.id === bookingId ? updated : prev));
      pushToast({
        title: 'Identity verified · Checked In',
        message: 'Patient arrival confirmed at hospital.',
        tone: 'success',
      });
      return { ok: true };
    },
    [bookings, pushToast]
  );

  const cancelBooking = useCallback(
    (bookingId: string) => {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
      );
      setOtpModalBooking((prev) => (prev?.id === bookingId ? null : prev));
      pushToast({
        title: 'Appointment cancelled',
        message: 'Your slot has been released.',
        tone: 'info',
      });
    },
    [pushToast]
  );

  const checkInBooking = useCallback(
    (bookingId: string) => {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId ? { ...b, status: 'checked-in', otpVerified: true } : b
        )
      );
      setOtpModalBooking((prev) =>
        prev?.id === bookingId ? { ...prev, status: 'checked-in', otpVerified: true } : prev
      );
      pushToast({
        title: 'Checked in at hospital',
        message: 'Reception confirmed your arrival.',
        tone: 'success',
      });
    },
    [pushToast]
  );

  const markBookingMissed = useCallback(
    (bookingId?: string) => {
      setMissedAppointmentsCount((prev) => {
        const next = prev + 1;
        if (next > 5) {
          pushToast({
            title: 'Booking restricted',
            message: `Missed ${next} appointments (limit: 5). New slot bookings are locked.`,
            tone: 'danger',
          });
        } else {
          pushToast({
            title: 'Missed appointment recorded',
            message: `${next}/5 missed appointments before booking restriction.`,
            tone: 'warning',
          });
        }
        return next;
      });
      if (bookingId) {
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: 'missed' } : b))
        );
      }
    },
    [pushToast]
  );

  const resetMissedAppointments = useCallback(() => {
    setMissedAppointmentsCount(0);
    setBookings((prev) =>
      prev.map((b) => (b.status === 'missed' ? { ...b, status: 'cancelled' } : b))
    );
    pushToast({
      title: 'Missed count reset',
      message: 'Booking access restored.',
      tone: 'success',
    });
  }, [pushToast]);

  const advanceQueue = useCallback(
    (bookingId: string) => {
      setBookings((prev) =>
        prev.map((b) => {
          if (b.id !== bookingId || b.status === 'cancelled' || b.status === 'completed') return b;
          const nextServing = Math.min(b.yourQueueNum + 1, b.currentServingNum + 1);
          const isTurn = nextServing === b.yourQueueNum;
          const isDone = nextServing > b.yourQueueNum;
          const nextStatus = isDone ? 'completed' : isTurn ? 'your-turn' : b.status;

          const updated: Booking = { ...b, currentServingNum: nextServing, status: nextStatus };
          setOtpModalBooking((curr) => (curr?.id === bookingId ? updated : curr));
          return updated;
        })
      );
    },
    []
  );

  const setMedicineStatus = useCallback(
    (medicineId: string, status: MedicineStatus) => {
      const nowLabel = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setMedicines((prev) =>
        prev.map((m) => {
          if (m.id !== medicineId) return m;
          let remaining = m.remainingUnits;
          if (m.status !== 'taken' && status === 'taken') {
            remaining = Math.max(0, m.remainingUnits - 1);
          } else if (m.status === 'taken' && status !== 'taken') {
            remaining = Math.min(m.totalUnits, m.remainingUnits + 1);
          }
          return {
            ...m,
            status,
            remainingUnits: remaining,
            lastActionAt: status === 'pending' ? undefined : nowLabel,
          };
        })
      );
      const med = medicines.find((m) => m.id === medicineId);
      if (med) {
        if (status === 'taken') {
          pushToast({ title: `Taken · ${med.name}`, message: `Logged at ${nowLabel}`, tone: 'success' });
        } else if (status === 'snoozed') {
          pushToast({
            title: `Snoozed 15 min · ${med.name}`,
            message: buildFoodReminderText(med.name, med.mealRelation, med.mealSlot),
            tone: 'warning',
          });
        } else if (status === 'skipped') {
          pushToast({ title: `Skipped · ${med.name}`, tone: 'info' });
        }
      }
    },
    [medicines, pushToast]
  );

  const addMedicine = useCallback(
    (input: NewMedicineInput) => {
      const newMed: Medicine = {
        id: makeId('med'),
        ...input,
        timeOfDay: input.timeOfDay || getTimeOfDayFrom24(input.time24),
        status: 'pending',
      };
      setMedicines((prev) => [...prev, newMed]);
      const foodNote = buildFoodReminderText(newMed.name, newMed.mealRelation, newMed.mealSlot);
      pushToast({
        title: `Alert scheduled · ${newMed.scheduledTime}`,
        message: foodNote,
        tone: 'success',
      });
      requestNotificationPermission();
    },
    [pushToast]
  );

  const deleteMedicine = useCallback(
    (medicineId: string) => {
      setMedicines((prev) => prev.filter((m) => m.id !== medicineId));
      pushToast({ title: 'Medicine removed', tone: 'info' });
    },
    [pushToast]
  );

  const refillMedicine = useCallback(
    (medicineId: string) => {
      setMedicines((prev) =>
        prev.map((m) => (m.id === medicineId ? { ...m, remainingUnits: m.totalUnits } : m))
      );
      pushToast({ title: 'Stock refilled', tone: 'success' });
    },
    [pushToast]
  );

  const addReport = useCallback(
    (report: HealthReport) => {
      setReports((prev) => [report, ...prev]);
      pushToast({
        title: 'Report analyzed',
        message: `Score: ${report.overallScore}/100. Ask AI below if you have questions.`,
        tone: 'success',
      });
    },
    [pushToast]
  );

  const addPrescription = useCallback(
    (rx: Prescription) => {
      setPrescriptions((prev) => [rx, ...prev]);
      pushToast({
        title: 'Prescription stored',
        message: `${rx.rxNumber} saved in your vault.`,
        tone: 'success',
      });
    },
    [pushToast]
  );

  const deletePrescription = useCallback(
    (rxId: string) => {
      setPrescriptions((prev) => prev.filter((rx) => rx.id !== rxId));
      pushToast({ title: 'Prescription removed', tone: 'info' });
    },
    [pushToast]
  );

  const syncPrescriptionToReminders = useCallback(
    (rx: Prescription): number => {
      const palette = ['#0F5252', '#0284C7', '#D97706', '#7C3AED', '#059669', '#E11D48'];
      let addedCount = 0;
      const existingNames = new Set(medicines.map((m) => m.name.toLowerCase()));
      const additions: Medicine[] = [];

      rx.medicines.forEach((rm, idx) => {
        if (!existingNames.has(rm.name.toLowerCase())) {
          const mealSlot: MealSlot =
            rm.timeOfDay === 'Morning'
              ? 'Breakfast'
              : rm.timeOfDay === 'Afternoon'
              ? 'Lunch'
              : 'Dinner';
          const mealRelation: MealRelation =
            rm.instruction === 'Before meal' || rm.instruction === 'Empty stomach'
              ? 'Before'
              : 'After';
          const time24 =
            rm.timeOfDay === 'Morning'
              ? '08:00'
              : rm.timeOfDay === 'Afternoon'
              ? '13:30'
              : rm.timeOfDay === 'Evening'
              ? '18:00'
              : '21:30';

          additions.push({
            id: makeId('med'),
            name: rm.name,
            dosage: rm.dosage,
            form: rm.dosage.toLowerCase().includes('spray')
              ? 'Inhaler'
              : rm.dosage.toLowerCase().includes('capsule') || rm.dosage.toLowerCase().includes('softgel')
              ? 'Capsule'
              : 'Tablet',
            timeOfDay: rm.timeOfDay,
            scheduledTime: rm.scheduledTime,
            time24,
            mealSlot,
            mealRelation,
            instruction: rm.instruction,
            prescribedBy: rx.doctorName,
            purpose: rx.diagnosis,
            remainingUnits: 30,
            totalUnits: 30,
            status: 'pending',
            accentColor: palette[idx % palette.length],
          });
          addedCount += 1;
        }
      });

      if (additions.length > 0) {
        setMedicines((prev) => [...prev, ...additions]);
        pushToast({
          title: `Synced ${addedCount} medicine${addedCount > 1 ? 's' : ''}`,
          message: 'Added to Medicine Alerts.',
          tone: 'success',
          actionLabel: 'View',
          onAction: () => navigateToSection('medicines'),
        });
      } else {
        pushToast({
          title: 'Already synced',
          message: 'All medicines from this prescription are already in Medicine Alerts.',
          tone: 'info',
        });
      }
      return addedCount;
    },
    [medicines, navigateToSection, pushToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        signIn,
        signUp,
        signInWithGoogle,
        signOut,
        activeView,
        setActiveView,
        navigateToSection,
        doctors,
        bookings,
        medicines,
        reports,
        prescriptions,
        profile,
        notifications,
        toasts,
        missedAppointmentsCount,
        isBookingRestricted,
        selectedDoctorId,
        setSelectedDoctorId,
        bookingPreselect,
        startBookingForDoctor,
        clearBookingPreselect,
        searchOpen,
        setSearchOpen,
        otpModalBooking,
        setOtpModalBooking,
        createBooking,
        verifyBookingOtp,
        cancelBooking,
        advanceQueue,
        checkInBooking,
        markBookingMissed,
        resetMissedAppointments,
        triggerAppointmentReminders,
        setMedicineStatus,
        addMedicine,
        deleteMedicine,
        refillMedicine,
        triggerMedicineAlert,
        addReport,
        addPrescription,
        deletePrescription,
        syncPrescriptionToReminders,
        markAllNotificationsRead,
        markNotificationRead,
        pushToast,
        dismissToast,
        getDoctorById,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

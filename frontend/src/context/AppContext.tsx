import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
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
  ConsultMode,
  Doctor,
  HealthReport,
  Medicine,
  MedicineStatus,
  NotificationItem,
  PatientProfile,
  Prescription,
  ToastItem,
  ViewRoute,
} from '../types';
import { hashPassword, loadFromStorage, makeId, saveToStorage } from '../utils/storage';

const STORAGE_KEYS = {
  users: 'pulseslot_v1_users',
  session: 'pulseslot_v2_remembered_session',
  bookings: 'pulseslot_v1_bookings',
  medicines: 'pulseslot_v1_medicines',
  reports: 'pulseslot_v1_reports',
  prescriptions: 'pulseslot_v1_prescriptions',
  profile: 'pulseslot_v1_profile',
  notifications: 'pulseslot_v1_notifications',
};

const DEMO_EMAIL = 'riya@pulseslot.health';
// Pre-computed fallback/seed demo user (password: pulse1234)
const DEMO_USER_BASE: AuthUser = {
  id: 'user-demo-riya',
  name: SEED_PROFILE.name,
  email: DEMO_EMAIL,
  phone: '+91 98204 51289',
  passwordHash: '', // verified via DEMO_PASSWORD or SHA-256 on check
  createdAt: '2026-08-01T09:00:00.000Z',
  memberId: SEED_PROFILE.memberId,
};

interface SignUpInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  age?: number;
  gender?: string;
  bloodGroup?: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface NewBookingInput {
  doctorId: string;
  date: string;
  time: string;
  mode: ConsultMode;
  estWaitMin: number;
  reasonTags: string[];
  notes: string;
  attachedRecordName?: string;
}

interface NewMedicineInput {
  name: string;
  dosage: string;
  form: Medicine['form'];
  timeOfDay: Medicine['timeOfDay'];
  scheduledTime: string;
  instruction: Medicine['instruction'];
  prescribedBy: string;
  purpose: string;
  remainingUnits: number;
  totalUnits: number;
  accentColor: string;
}

interface AppContextValue {
  currentUser: AuthUser | null;
  signIn: (email: string, password: string, remember?: boolean) => Promise<AuthResult>;
  signUp: (input: SignUpInput) => Promise<AuthResult>;
  signInDemo: () => void;
  signOut: () => void;
  activeView: ViewRoute;
  setActiveView: (view: ViewRoute) => void;
  doctors: Doctor[];
  bookings: Booking[];
  medicines: Medicine[];
  reports: HealthReport[];
  prescriptions: Prescription[];
  profile: PatientProfile;
  notifications: NotificationItem[];
  toasts: ToastItem[];
  selectedDoctorId: string | null;
  setSelectedDoctorId: (id: string | null) => void;
  bookingPreselect: { doctorId?: string; time?: string } | null;
  startBookingForDoctor: (doctorId: string, time?: string) => void;
  clearBookingPreselect: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  queuePassModalBooking: Booking | null;
  setQueuePassModalBooking: (booking: Booking | null) => void;

  // Actions
  createBooking: (input: NewBookingInput) => Booking;
  cancelBooking: (bookingId: string) => void;
  advanceQueue: (bookingId: string) => void;
  checkInBooking: (bookingId: string) => void;
  setMedicineStatus: (medicineId: string, status: MedicineStatus) => void;
  addMedicine: (input: NewMedicineInput) => void;
  deleteMedicine: (medicineId: string) => void;
  refillMedicine: (medicineId: string) => void;
  addReport: (report: HealthReport) => void;
  addPrescription: (rx: Prescription) => void;
  deletePrescription: (rxId: string) => void;
  syncPrescriptionToReminders: (rx: Prescription) => number;
  updateProfile: (patch: Partial<PatientProfile>) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  getDoctorById: (id: string) => Doctor | undefined;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<AuthUser[]>(() => {
    const stored = loadFromStorage<AuthUser[]>(STORAGE_KEYS.users, []);
    if (!stored.some((u) => u.email.toLowerCase() === DEMO_EMAIL)) {
      return [DEMO_USER_BASE, ...stored];
    }
    return stored;
  });
  // Always clear legacy auto-session so opening the app shows Sign In / Sign Up unless user opts in
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      window.localStorage.removeItem('pulseslot_v1_session');
    } catch {
      // Ignore storage errors
    }
    return loadFromStorage<AuthUser | null>(STORAGE_KEYS.session, null);
  });

  const [activeView, setActiveView] = useState<ViewRoute>('overview');
  const [doctors] = useState<Doctor[]>(SEED_DOCTORS);

  const [bookings, setBookings] = useState<Booking[]>(() =>
    loadFromStorage(STORAGE_KEYS.bookings, SEED_BOOKINGS)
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
  const [queuePassModalBooking, setQueuePassModalBooking] = useState<Booking | null>(null);

  useEffect(() => saveToStorage(STORAGE_KEYS.users, users), [users]);
  useEffect(() => saveToStorage(STORAGE_KEYS.bookings, bookings), [bookings]);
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
    }, 4500);
  }, []);

  const pushNotification = useCallback((item: Omit<NotificationItem, 'id' | 'read'>) => {
    setNotifications((prev) => [
      { ...item, id: makeId('notif'), read: false },
      ...prev.slice(0, 14),
    ]);
  }, []);

  const getDoctorById = useCallback(
    (id: string) => doctors.find((d) => d.id === id),
    [doctors]
  );

  const startBookingForDoctor = useCallback((doctorId: string, time?: string) => {
    setBookingPreselect({ doctorId, time });
    setSelectedDoctorId(null);
    setActiveView('booking');
  }, []);

  const clearBookingPreselect = useCallback(() => {
    setBookingPreselect(null);
  }, []);

  const createBooking = useCallback(
    (input: NewBookingInput): Booking => {
      const doctor = doctors.find((d) => d.id === input.doctorId);
      const letter = doctor ? doctor.name.replace(/^Dr\.\s+/, '').charAt(0).toUpperCase() : 'P';
      const queueNum = 12 + Math.floor(Math.random() * 14);
      const servingNum = Math.max(1, queueNum - (input.estWaitMin <= 8 ? 2 : 3));
      const newBooking: Booking = {
        id: makeId('bk'),
        token: `${letter}-${String(queueNum).padStart(2, '0')}`,
        doctorId: input.doctorId,
        date: input.date,
        time: input.time,
        mode: input.mode,
        status: 'active',
        currentServingNum: servingNum,
        yourQueueNum: queueNum,
        estWaitMin: input.estWaitMin,
        reasonTags: input.reasonTags,
        notes: input.notes,
        attachedRecordName: input.attachedRecordName,
        createdAt: new Date().toISOString(),
      };
      setBookings((prev) => [newBooking, ...prev]);
      setQueuePassModalBooking(newBooking);
      pushToast({
        title: `Slot confirmed · Token #${newBooking.token}`,
        message: `${doctor?.name ?? 'Doctor'} at ${input.time}`,
        tone: 'success',
      });
      pushNotification({
        title: `Confirmed · Token #${newBooking.token}`,
        message: `Your ${input.mode === 'video' ? 'video' : 'in-clinic'} slot with ${doctor?.name ?? 'your doctor'} is locked for ${input.time}.`,
        timeLabel: 'Just now',
        type: 'queue',
        targetView: 'booking',
      });
      return newBooking;
    },
    [doctors, pushNotification, pushToast]
  );

  const cancelBooking = useCallback(
    (bookingId: string) => {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled', estWaitMin: 0 } : b))
      );
      setQueuePassModalBooking((prev) => (prev?.id === bookingId ? null : prev));
      pushToast({
        title: 'Slot cancelled',
        message: 'Your queue token has been released back to the clinic.',
        tone: 'info',
      });
    },
    [pushToast]
  );

  const checkInBooking = useCallback(
    (bookingId: string) => {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? { ...b, status: b.currentServingNum >= b.yourQueueNum ? 'your-turn' : 'checked-in' }
            : b
        )
      );
      pushToast({
        title: 'Checked in digitally',
        message: 'Reception notified — please stay seated in the lounge.',
        tone: 'success',
      });
    },
    [pushToast]
  );

  const advanceQueue = useCallback(
    (bookingId: string) => {
      setBookings((prev) =>
        prev.map((b) => {
          if (b.id !== bookingId || b.status === 'cancelled' || b.status === 'completed') return b;
          const nextServing = Math.min(b.yourQueueNum + 1, b.currentServingNum + 1);
          const ahead = Math.max(0, b.yourQueueNum - nextServing);
          const isTurn = nextServing === b.yourQueueNum;
          const isDone = nextServing > b.yourQueueNum;
          const nextStatus = isDone ? 'completed' : isTurn ? 'your-turn' : b.status;
          const nextWait = isDone || isTurn ? 0 : ahead * 4;

          if (isTurn) {
            pushToast({
              title: `It’s your turn! Token #${b.token}`,
              message: 'Head to consultation room 2 now.',
              tone: 'success',
            });
            pushNotification({
              title: `Now calling #${b.token}`,
              message: 'Please proceed to the doctor’s cabin right away.',
              timeLabel: 'Just now',
              type: 'queue',
              targetView: 'booking',
            });
          } else if (isDone) {
            pushToast({
              title: `Visit completed · Token #${b.token}`,
              message: 'Moved to Past Visits. Digital Rx will appear in your vault.',
              tone: 'info',
            });
          }

          const updated: Booking = {
            ...b,
            currentServingNum: nextServing,
            estWaitMin: nextWait,
            status: nextStatus,
          };
          setQueuePassModalBooking((curr) => (curr?.id === bookingId ? updated : curr));
          return updated;
        })
      );
    },
    [pushNotification, pushToast]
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
          pushToast({
            title: `Marked taken · ${med.name}`,
            message: `Logged at ${nowLabel}`,
            tone: 'success',
          });
        } else if (status === 'snoozed') {
          pushToast({
            title: `Snoozed 15 min · ${med.name}`,
            message: 'We’ll gently remind you shortly.',
            tone: 'warning',
          });
        } else if (status === 'skipped') {
          pushToast({
            title: `Skipped dose · ${med.name}`,
            message: 'Logged in today’s tracker.',
            tone: 'info',
          });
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
        status: 'pending',
      };
      setMedicines((prev) => [...prev, newMed]);
      pushToast({
        title: `Reminder added · ${newMed.name}`,
        message: `${newMed.timeOfDay} at ${newMed.scheduledTime}`,
        tone: 'success',
      });
    },
    [pushToast]
  );

  const deleteMedicine = useCallback(
    (medicineId: string) => {
      setMedicines((prev) => prev.filter((m) => m.id !== medicineId));
      pushToast({ title: 'Reminder removed', tone: 'info' });
    },
    [pushToast]
  );

  const refillMedicine = useCallback(
    (medicineId: string) => {
      setMedicines((prev) =>
        prev.map((m) => (m.id === medicineId ? { ...m, remainingUnits: m.totalUnits } : m))
      );
      pushToast({
        title: 'Stock updated',
        message: 'Refilled to a full pack.',
        tone: 'success',
      });
    },
    [pushToast]
  );

  const addReport = useCallback(
    (report: HealthReport) => {
      setReports((prev) => [report, ...prev]);
      pushToast({
        title: 'Health report analyzed',
        message: `Overall score: ${report.overallScore}/100`,
        tone: 'success',
      });
      pushNotification({
        title: `Report ready · ${report.title}`,
        message: `Scored ${report.overallScore}/100. Tap to explore biomarker insights.`,
        timeLabel: 'Just now',
        type: 'report',
        targetView: 'reports',
      });
    },
    [pushNotification, pushToast]
  );

  const addPrescription = useCallback(
    (rx: Prescription) => {
      setPrescriptions((prev) => [rx, ...prev]);
      pushToast({
        title: 'Prescription saved',
        message: `${rx.rxNumber} stored securely in your vault.`,
        tone: 'success',
      });
      pushNotification({
        title: `New Rx stored · ${rx.doctorName}`,
        message: `${rx.diagnosis} (${rx.medicines.length} medicines)`,
        timeLabel: 'Just now',
        type: 'rx',
        targetView: 'prescriptions',
      });
    },
    [pushNotification, pushToast]
  );

  const deletePrescription = useCallback(
    (rxId: string) => {
      setPrescriptions((prev) => prev.filter((rx) => rx.id !== rxId));
      pushToast({ title: 'Prescription removed from vault', tone: 'info' });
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
          message: 'Added to your daily Medicine Reminders schedule.',
          tone: 'success',
          actionLabel: 'View',
          onAction: () => setActiveView('medicines'),
        });
      } else {
        pushToast({
          title: 'Already synced',
          message: 'All medicines from this prescription are already in your reminders.',
          tone: 'info',
        });
      }
      return addedCount;
    },
    [medicines, pushToast]
  );

  const updateProfile = useCallback(
    (patch: Partial<PatientProfile>) => {
      setProfile((prev) => ({ ...prev, ...patch }));
      pushToast({ title: 'Health card updated', tone: 'success' });
    },
    [pushToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const signIn = useCallback(
    async (email: string, password: string, remember = false): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !password) {
        return { ok: false, error: 'Please enter both email and password.' };
      }
      const user = users.find((u) => u.email.toLowerCase() === normalized);
      if (!user) {
        return { ok: false, error: 'No account found with that email. Try signing up!' };
      }

      const incomingHash = await hashPassword(password);
      const isDemoMatch =
        user.id === DEMO_USER_BASE.id && (password === 'pulse1234' || user.passwordHash === incomingHash);

      if (!isDemoMatch && user.passwordHash !== incomingHash) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }

      setCurrentUser(user);
      if (remember) {
        saveToStorage(STORAGE_KEYS.session, user);
      } else {
        try {
          window.localStorage.removeItem(STORAGE_KEYS.session);
        } catch {
          // Ignore storage errors
        }
      }
      setProfile((prev) => ({
        ...prev,
        name: user.name,
        memberId: user.memberId,
      }));
      setActiveView('overview');
      pushToast({
        title: `Welcome back, ${user.name.split(' ')[0]}!`,
        message: 'Your queue passes, reminders, and vault are ready.',
        tone: 'success',
      });
      return { ok: true };
    },
    [pushToast, users]
  );

  const signUp = useCallback(
    async (input: SignUpInput): Promise<AuthResult> => {
      const normalizedEmail = input.email.trim().toLowerCase();
      const trimmedName = input.name.trim();
      if (trimmedName.length < 2) {
        return { ok: false, error: 'Please enter your full name.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (input.password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters long.' };
      }
      if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, error: 'An account with this email already exists. Please sign in.' };
      }

      const initials = trimmedName
        .split(' ')
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('')
        .slice(0, 2);
      const memberId = `PS-${Math.floor(1000 + Math.random() * 8999)}-${initials || 'PT'}`;
      const passwordHash = await hashPassword(input.password);

      const newUser: AuthUser = {
        id: makeId('user'),
        name: trimmedName,
        email: normalizedEmail,
        phone: input.phone.trim(),
        passwordHash,
        createdAt: new Date().toISOString(),
        memberId,
      };

      setUsers((prev) => [newUser, ...prev]);
      setCurrentUser(newUser);
      setProfile((prev) => ({
        ...prev,
        name: trimmedName,
        age: input.age && input.age > 0 ? input.age : prev.age,
        gender: input.gender || prev.gender,
        bloodGroup: input.bloodGroup || prev.bloodGroup,
        memberId,
      }));
      setActiveView('overview');
      pushToast({
        title: `Account created · Welcome, ${trimmedName.split(' ')[0]}!`,
        message: `Member ID ${memberId} is now active.`,
        tone: 'success',
      });
      return { ok: true };
    },
    [pushToast, users]
  );

  const signInDemo = useCallback(() => {
    setCurrentUser(DEMO_USER_BASE);
    setProfile(SEED_PROFILE);
    setActiveView('overview');
    pushToast({
      title: 'Signed in as Riya Deshmukh',
      message: 'Exploring PulseSlot with sample health data.',
      tone: 'info',
    });
  }, [pushToast]);

  const signOut = useCallback(() => {
    setCurrentUser(null);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.session);
      window.localStorage.removeItem('pulseslot_v1_session');
    } catch {
      // Ignore storage errors
    }
    setSelectedDoctorId(null);
    setQueuePassModalBooking(null);
    setSearchOpen(false);
    pushToast({
      title: 'Signed out safely',
      message: 'See you next time — stay healthy!',
      tone: 'info',
    });
  }, [pushToast]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        signIn,
        signUp,
        signInDemo,
        signOut,
        activeView,
        setActiveView,
        doctors,
        bookings,
        medicines,
        reports,
        prescriptions,
        profile,
        notifications,
        toasts,
        selectedDoctorId,
        setSelectedDoctorId,
        bookingPreselect,
        startBookingForDoctor,
        clearBookingPreselect,
        searchOpen,
        setSearchOpen,
        queuePassModalBooking,
        setQueuePassModalBooking,
        createBooking,
        cancelBooking,
        advanceQueue,
        checkInBooking,
        setMedicineStatus,
        addMedicine,
        deleteMedicine,
        refillMedicine,
        addReport,
        addPrescription,
        deletePrescription,
        syncPrescriptionToReminders,
        updateProfile,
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

import { create } from 'zustand';
import { Patient, Token, Visit, OPDType, TokenStatus, UserRole, OPD_CONFIGS } from '@/types/clinic';

interface ClinicState {
  // Data
  patients: Patient[];
  tokens: Token[];
  visits: Visit[];

  // Current user
  currentRole: UserRole;

  // Counters for tokens
  tokenCounters: Record<OPDType, number>;
  mrCounter: number;

  // Actions
  setCurrentRole: (role: UserRole) => void;

  // Patient actions
  addPatient: (patient: Omit<Patient, 'id' | 'mrNumber' | 'createdAt'>) => Patient;
  findPatientByPhone: (phone: string) => Patient | undefined;
  findPatientByMR: (mrNumber: string) => Patient | undefined;

  // Token actions
  createToken: (patientId: string, opdType: OPDType, priority?: Token['priority'], consultantId?: string) => Token;
  updateTokenStatus: (tokenId: string, status: TokenStatus) => void;
  getTokensByOPD: (opdType: OPDType) => Token[];
  getTokensByStatus: (status: TokenStatus) => Token[];
  getActiveTokens: () => Token[];

  // Visit actions
  createVisit: (patientId: string, tokenId: string, opdType: OPDType) => Visit;
  updateVisit: (visitId: string, data: Partial<Visit>) => void;
  getVisitByToken: (tokenId: string) => Visit | undefined;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

const generateMRNumber = (counter: number) => {
  const year = new Date().getFullYear();
  return `MR-${year}-${String(counter).padStart(6, '0')}`;
};

const generateTokenNumber = (opdType: OPDType, counter: number) => {
  const config = OPD_CONFIGS.find(c => c.type === opdType);
  return `${config?.prefix || 'TOK'}-${String(counter).padStart(3, '0')}`;
};

// Demo patients for initial state
const demoPatients: Patient[] = [
  {
    id: '1',
    mrNumber: 'MR-2024-000001',
    firstName: 'Ayesha',
    lastName: 'Khan',
    dateOfBirth: '1985-03-15',
    gender: 'female',
    phone: '+923001234567',
    email: 'ayesha.khan@email.com',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    mrNumber: 'MR-2024-000002',
    firstName: 'Muhammad',
    lastName: 'Ali',
    dateOfBirth: '1978-07-22',
    gender: 'male',
    phone: '+923217654321',
    createdAt: new Date().toISOString(),
  },
];

// Demo tokens for initial state
const demoTokens: Token[] = [
  {
    id: 't1',
    tokenNumber: 'GYN-001',
    patientId: '1',
    opdType: 'gynecology',
    status: 'with-consultant',
    priority: 'normal',
    visitId: 'v1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 't2',
    tokenNumber: 'CAR-001',
    patientId: '2',
    opdType: 'cardiology',
    status: 'waiting-for-vitals',
    priority: 'urgent',
    visitId: 'v2',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 't3',
    tokenNumber: 'PED-001',
    patientId: '1',
    opdType: 'pediatrics',
    status: 'registered',
    priority: 'normal',
    visitId: 'v3',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const useClinicStore = create<ClinicState>((set, get) => ({
  patients: demoPatients,
  tokens: demoTokens,
  visits: [],
  currentRole: 'reception',
  tokenCounters: {
    gynecology: 2,
    pediatrics: 2,
    ent: 1,
    dental: 1,
    general: 1,
    cardiology: 2,
  },
  mrCounter: 3,

  setCurrentRole: (role) => set({ currentRole: role }),

  addPatient: (patientData) => {
    const state = get();
    const newPatient: Patient = {
      ...patientData,
      id: generateId(),
      mrNumber: generateMRNumber(state.mrCounter),
      createdAt: new Date().toISOString(),
    };

    set({
      patients: [...state.patients, newPatient],
      mrCounter: state.mrCounter + 1,
    });

    return newPatient;
  },

  findPatientByPhone: (phone) => {
    return get().patients.find(p => p.phone === phone);
  },

  findPatientByMR: (mrNumber) => {
    return get().patients.find(p => p.mrNumber === mrNumber);
  },

  createToken: (patientId, opdType, priority = 'normal', consultantId) => {
    const state = get();
    const counter = state.tokenCounters[opdType] || 1;
    const visitId = generateId();

    const newToken: Token = {
      id: generateId(),
      tokenNumber: generateTokenNumber(opdType, counter),
      patientId,
      opdType,
      status: 'registered',
      priority,
      visitId,
      consultantId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    set({
      tokens: [...state.tokens, newToken],
      tokenCounters: {
        ...state.tokenCounters,
        [opdType]: counter + 1,
      },
    });

    // Also create the visit
    get().createVisit(patientId, newToken.id, opdType);

    return newToken;
  },

  updateTokenStatus: (tokenId, status) => {
    set(state => ({
      tokens: state.tokens.map(t =>
        t.id === tokenId
          ? { ...t, status, updatedAt: new Date().toISOString() }
          : t
      ),
    }));
  },

  getTokensByOPD: (opdType) => {
    const state = get();
    return state.tokens
      .filter(t => t.opdType === opdType && t.status !== 'completed')
      .map(t => ({
        ...t,
        patient: state.patients.find(p => p.id === t.patientId),
      }));
  },

  getTokensByStatus: (status) => {
    const state = get();
    return state.tokens
      .filter(t => t.status === status)
      .map(t => ({
        ...t,
        patient: state.patients.find(p => p.id === t.patientId),
      }));
  },

  getActiveTokens: () => {
    const state = get();
    return state.tokens
      .filter(t => t.status !== 'completed')
      .map(t => ({
        ...t,
        patient: state.patients.find(p => p.id === t.patientId),
      }));
  },

  createVisit: (patientId, tokenId, opdType) => {
    const config = OPD_CONFIGS.find(c => c.type === opdType);
    const newVisit: Visit = {
      id: generateId(),
      patientId,
      tokenId,
      opdType,
      consultationFee: config?.consultationFee || 300,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    set(state => ({
      visits: [...state.visits, newVisit],
    }));

    return newVisit;
  },

  updateVisit: (visitId, data) => {
    set(state => ({
      visits: state.visits.map(v =>
        v.id === visitId ? { ...v, ...data } : v
      ),
    }));
  },

  getVisitByToken: (tokenId) => {
    return get().visits.find(v => v.tokenId === tokenId);
  },
}));

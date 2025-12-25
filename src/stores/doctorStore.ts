
import { create } from 'zustand';
import { Doctor, DoctorSchedule, DoctorLeave } from '@/types/doctor';
import { OPDType } from '@/types/clinic';

interface DoctorState {
    doctors: Doctor[];
    schedules: DoctorSchedule[];
    leaves: DoctorLeave[];

    // Actions
    addDoctor: (doctor: Omit<Doctor, 'id' | 'createdAt' | 'updatedAt'>) => Doctor;
    updateDoctor: (id: string, updates: Partial<Doctor>) => void;
    deleteDoctor: (id: string) => void;

    addSchedule: (schedule: Omit<DoctorSchedule, 'id'>) => void;
    updateSchedule: (id: string, updates: Partial<DoctorSchedule>) => void;
    getTeacherDoctors: (opdType: OPDType) => Doctor[];
    getAvailableDoctors: (opdType: OPDType, date: Date, time: string) => Doctor[];
}

const generateId = () => Math.random().toString(36).substring(2, 15);

// Mock Data
const mockDoctors: Doctor[] = [
    {
        id: 'd1',
        name: 'Dr. Fatima Ahmed',
        qualification: 'MBBS, FCPS',
        specialization: ['gynecology'],
        registrationNumber: 'PMC-12345',
        contactNumber: '0300-1234567',
        email: 'fatima@clinic.com',
        roomNumber: '101',
        consultationFee: { gynecology: 1200, pediatrics: 0, ent: 0, dental: 0, general: 0, cardiology: 0 },
        status: 'active',
        isJunior: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'd2',
        name: 'Dr. Usman Malik',
        qualification: 'MD, Cardiology',
        specialization: ['cardiology'],
        registrationNumber: 'PMC-67890',
        contactNumber: '0300-7654321',
        email: 'usman@clinic.com',
        roomNumber: '205',
        consultationFee: { cardiology: 2000, gynecology: 0, pediatrics: 0, ent: 0, dental: 0, general: 0 },
        status: 'active',
        isJunior: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    }
];

export const useDoctorStore = create<DoctorState>((set, get) => ({
    doctors: mockDoctors,
    schedules: [],
    leaves: [],

    addDoctor: (data) => {
        const newDoctor: Doctor = {
            ...data,
            id: generateId(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isJunior: data.isJunior || false,
        };
        set((state) => ({ doctors: [...state.doctors, newDoctor] }));
        return newDoctor;
    },

    updateDoctor: (id, updates) => {
        set((state) => ({
            doctors: state.doctors.map((doc) =>
                doc.id === id ? { ...doc, ...updates, updatedAt: new Date().toISOString() } : doc
            ),
        }));
    },

    deleteDoctor: (id) => {
        set((state) => ({
            doctors: state.doctors.filter((doc) => doc.id !== id),
        }));
    },

    addSchedule: (data) => {
        const newSchedule: DoctorSchedule = {
            ...data,
            id: generateId(),
        };
        set((state) => ({ schedules: [...state.schedules, newSchedule] }));
    },

    updateSchedule: (id, updates) => {
        set((state) => ({
            schedules: state.schedules.map(sch =>
                sch.id === id ? { ...sch, ...updates } : sch
            )
        }));
    },

    getTeacherDoctors: (opdType) => {
        return get().doctors.filter(d => d.specialization.includes(opdType) && !d.isJunior && d.status === 'active');
    },

    getAvailableDoctors: (opdType, date, time) => {
        // Logic to check schedule and leaves
        // This is a simplified version
        const state = get();
        const dayOfWeek = date.getDay(); // 0-6

        const availableIds = state.schedules.filter(sch =>
            sch.opdType === opdType &&
            sch.dayOfWeek === dayOfWeek &&
            sch.startTime <= time &&
            sch.endTime >= time
        ).map(sch => sch.doctorId);

        return state.doctors.filter(d => availableIds.includes(d.id) && d.status === "active");
    }

}));

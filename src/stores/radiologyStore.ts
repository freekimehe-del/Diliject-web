
import { create } from 'zustand';
import { RadiologyOrder, RadiologyTest, RadiologyAppointment, RadiologyResult, Modality } from '@/types/radiology';

interface RadiologyState {
    orders: RadiologyOrder[];
    tests: RadiologyTest[];
    modalities: Modality[];
    appointments: RadiologyAppointment[];
    results: RadiologyResult[];

    // Actions
    addOrder: (order: Omit<RadiologyOrder, 'id' | 'status' | 'orderDate'>) => void;
    updateTestStatus: (orderId: string, testId: string, status: RadiologyOrder['tests'][0]['status']) => void;
    scheduleAppointment: (appointment: Omit<RadiologyAppointment, 'id' | 'status'>) => void;
    saveReport: (result: Omit<RadiologyResult, 'id' | 'createdAt'>) => void;

    getPendingOrders: () => RadiologyOrder[];
    getScheduledAppointments: () => RadiologyAppointment[];
}

const MOCK_TESTS: RadiologyTest[] = [
    { id: 'rad1', code: 'CXR', name: 'Chest X-Ray PA View', modality: 'X-RAY', price: 500 },
    { id: 'rad2', code: 'USG-ABD', name: 'USG Abdomen & Pelvis', modality: 'ULTRASOUND', price: 1200 },
    { id: 'rad3', code: 'CT-HEAD', name: 'CT Head Plain', modality: 'CT', price: 2500 },
    { id: 'rad4', code: 'MRI-KNEE', name: 'MRI Knee Joint', modality: 'MRI', price: 6000 },
];

const MOCK_MODALITIES: Modality[] = [
    { id: 'mod1', name: 'X-Ray Room 1', type: 'X-RAY', roomNumber: 'R-101', status: 'active' },
    { id: 'mod2', name: 'Ultrasound Room A', type: 'ULTRASOUND', roomNumber: 'R-102', status: 'active' },
    { id: 'mod3', name: 'CT Scan Suite', type: 'CT', roomNumber: 'R-103', status: 'active' },
];

export const useRadiologyStore = create<RadiologyState>((set, get) => ({
    orders: [],
    tests: MOCK_TESTS,
    modalities: MOCK_MODALITIES,
    appointments: [],
    results: [],

    addOrder: (orderData) => set((state) => {
        const newOrder: RadiologyOrder = {
            ...orderData,
            id: Math.random().toString(36).substr(2, 9),
            status: 'pending',
            orderDate: new Date().toISOString(),
        };
        return { orders: [newOrder, ...state.orders] };
    }),

    updateTestStatus: (orderId, testId, status) => set((state) => ({
        orders: state.orders.map(o => {
            if (o.id === orderId) {
                const updatedTests = o.tests.map(t => t.testId === testId ? { ...t, status } : t);
                // Check if all tests are reported to close order
                const allReported = updatedTests.every(t => t.status === 'reported');
                return {
                    ...o,
                    tests: updatedTests,
                    status: allReported ? 'reported' : o.status
                };
            }
            return o;
        })
    })),

    scheduleAppointment: (apptData) => set((state) => {
        const newAppt: RadiologyAppointment = {
            ...apptData,
            id: Math.random().toString(36).substr(2, 9),
            status: 'scheduled'
        };

        // Update order status to scheduled
        const updatedOrders = state.orders.map(o => {
            if (o.id === apptData.orderId) {
                return {
                    ...o,
                    tests: o.tests.map(t => t.testId === apptData.testId ? { ...t, status: 'scheduled' as const } : t)
                };
            }
            return o;
        });

        return { appointments: [newAppt, ...state.appointments], orders: updatedOrders };
    }),

    saveReport: (resultData) => set((state) => {
        const newResult: RadiologyResult = {
            ...resultData,
            id: Math.random().toString(36).substr(2, 9),
            createdAt: new Date().toISOString(),
            status: 'final', // simplified
            finalizedAt: new Date().toISOString()
        };

        // Update test status to reported
        const updatedOrders = state.orders.map(o => {
            if (o.id === resultData.orderId) {
                return {
                    ...o,
                    tests: o.tests.map(t => t.testId === resultData.testId ? { ...t, status: 'reported' as const } : t)
                };
            }
            return o;
        });

        return {
            results: [...state.results, newResult],
            orders: updatedOrders
        };
    }),

    getPendingOrders: () => get().orders.filter(o => o.status === 'pending' || o.status === 'scheduled'),

    getScheduledAppointments: () => get().appointments.filter(a => a.status === 'scheduled'),
}));


import { create } from 'zustand';
import { LabTest, LabOrder, LabSample, LabResult, LabInventoryItem } from '@/types/lab';

interface LabState {
    tests: LabTest[];
    orders: LabOrder[];
    samples: LabSample[];
    results: LabResult[];
    inventory: LabInventoryItem[];

    // Actions
    addOrder: (order: Omit<LabOrder, 'id' | 'status' | 'orderDate'>) => void;
    updateOrderStatus: (id: string, status: LabOrder['status']) => void;
    collectSample: (orderId: string, sampleType: string) => void;
    processSample: (sampleId: string) => void;
    submitResult: (orderId: string, testId: string, result: Partial<LabResult>) => void;
    verifyResult: (resultId: string) => void;

    getPendingOrders: () => LabOrder[];
    getPendingSamples: () => LabSample[];
    getTestsByDept: (dept: string) => LabTest[];
}

const MOCK_TESTS: LabTest[] = [
    { id: 't1', code: 'CBC', name: 'Complete Blood Count', department: 'hematology', sampleType: 'blood', price: 500, tatHours: 24, isActive: true },
    { id: 't2', code: 'LIPID', name: 'Lipid Profile', department: 'biochemistry', sampleType: 'blood', price: 800, tatHours: 24, isActive: true },
    { id: 't3', code: 'BSL-F', name: 'Blood Sugar Fasting', department: 'biochemistry', sampleType: 'blood', price: 100, tatHours: 4, isActive: true },
    { id: 't4', code: 'URINE-R', name: 'Urine Routine', department: 'pathology', sampleType: 'urine', price: 200, tatHours: 6, isActive: true },
    { id: 't5', code: 'TSH', name: 'Thyroid Stimulating Hormone', department: 'biochemistry', sampleType: 'blood', price: 400, tatHours: 24, isActive: true },
];

const MOCK_INVENTORY: LabInventoryItem[] = [
    { id: 'inv1', name: 'CBC Reagent Kit', type: 'reagent', quantity: 50, unit: 'kits', expiryDate: '2025-12-01', reorderLevel: 10 },
    { id: 'inv2', name: 'Sample Vials (EDTA)', type: 'consumable', quantity: 500, unit: 'pcs', expiryDate: '2030-01-01', reorderLevel: 100 },
    { id: 'inv3', name: 'Microscope Slides', type: 'consumable', quantity: 200, unit: 'boxes', expiryDate: '2030-01-01', reorderLevel: 20 },
];

export const useLabStore = create<LabState>((set, get) => ({
    tests: MOCK_TESTS,
    orders: [],
    samples: [],
    results: [],
    inventory: MOCK_INVENTORY,

    addOrder: (orderData) => set((state) => {
        const newOrder: LabOrder = {
            ...orderData,
            id: Math.random().toString(36).substr(2, 9),
            status: 'pending',
            orderDate: new Date().toISOString(),
        };
        return { orders: [newOrder, ...state.orders] };
    }),

    updateOrderStatus: (id, status) => set((state) => ({
        orders: state.orders.map(o => o.id === id ? { ...o, status } : o)
    })),

    collectSample: (orderId, sampleType) => set((state) => {
        const order = state.orders.find(o => o.id === orderId);
        if (!order) return state;

        const newSample: LabSample = {
            id: `SAMP-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
            orderId,
            testIds: order.tests.map(t => t.testId),
            patientName: 'Unknown', // In real app, fetch from patient store or order
            sampleType: sampleType as any,
            collectedAt: new Date().toISOString(),
            status: 'collected'
        };

        // Update order status
        const updatedOrders = state.orders.map(o =>
            o.id === orderId ? { ...o, status: 'collected' as const } : o
        );

        return { samples: [...state.samples, newSample], orders: updatedOrders };
    }),

    processSample: (sampleId) => set((state) => ({
        samples: state.samples.map(s =>
            s.id === sampleId ? { ...s, status: 'processing', receivedAt: new Date().toISOString() } : s
        )
    })),

    submitResult: (orderId, testId, resultData) => set((state) => {
        const newResult: LabResult = {
            id: Math.random().toString(36).substr(2, 9),
            orderId,
            testId,
            patientId: 'p1', // mock
            value: '', // mock
            units: '', // mock
            referenceRange: '', // mock
            isAbnormal: false,
            isCritical: false,
            ...resultData,
        };

        // Determine overall order status
        // Simple logic: if this was the last pending test

        return { results: [...state.results, newResult] };
    }),

    verifyResult: (resultId) => set((state) => ({
        results: state.results.map(r =>
            r.id === resultId ? { ...r, verifiedAt: new Date().toISOString() } : r
        )
    })),

    getPendingOrders: () => get().orders.filter(o => o.status === 'pending'),

    getPendingSamples: () => get().samples.filter(s => s.status === 'collected' || s.status === 'received'),

    getTestsByDept: (dept) => get().tests.filter(t => t.department === dept),
}));

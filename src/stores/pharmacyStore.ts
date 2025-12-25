
import { create } from 'zustand';
import { Medicine, Prescription, PharmacySale } from '@/types/pharmacy';

interface PharmacyState {
    medicines: Medicine[];
    prescriptions: Prescription[];
    sales: PharmacySale[];

    // Actions
    addMedicine: (medicine: Omit<Medicine, 'id'>) => void;
    updateMedicine: (id: string, updates: Partial<Medicine>) => void;
    deleteMedicine: (id: string) => void;

    createPrescription: (prescription: Omit<Prescription, 'id' | 'createdAt' | 'status'>) => void;
    dispensePrescription: (id: string, saleData: Omit<PharmacySale, 'id' | 'createdAt'>) => void;

    getLowStockMedicines: () => Medicine[];
    searchMedicines: (query: string) => Medicine[];
}

// Mock Data
const MOCK_MEDICINES: Medicine[] = [
    {
        id: 'med-1',
        name: 'Paracetamol 500mg',
        genericName: 'Paracetamol',
        category: 'tablet',
        manufacturer: 'GSK',
        sellingPrice: 2.50,
        purchasePrice: 1.50,
        currentStock: 500,
        reorderLevel: 100,
        status: 'active',
        batchNumber: 'B-123',
        expiryDate: '2025-12-31'
    },
    {
        id: 'med-2',
        name: 'Amoxicillin 500mg',
        category: 'tablet',
        sellingPrice: 10.00,
        purchasePrice: 6.00,
        currentStock: 50,
        reorderLevel: 100, // Low stock
        status: 'active',
        batchNumber: 'B-124',
        expiryDate: '2024-10-15'
    },
    {
        id: 'med-3',
        name: 'Cough Syrup 100ml',
        category: 'syrup',
        sellingPrice: 85.00,
        purchasePrice: 50.00,
        currentStock: 200,
        reorderLevel: 20,
        status: 'active',
        batchNumber: 'B-125',
        expiryDate: '2026-01-01'
    }
];

export const usePharmacyStore = create<PharmacyState>((set, get) => ({
    medicines: MOCK_MEDICINES,
    prescriptions: [],
    sales: [],

    addMedicine: (medicine) => set((state) => ({
        medicines: [...state.medicines, { ...medicine, id: Math.random().toString(36).substr(2, 9) }]
    })),

    updateMedicine: (id, updates) => set((state) => ({
        medicines: state.medicines.map(m => m.id === id ? { ...m, ...updates } : m)
    })),

    deleteMedicine: (id) => set((state) => ({
        medicines: state.medicines.filter(m => m.id !== id)
    })),

    createPrescription: (prescriptionData) => set((state) => ({
        prescriptions: [...state.prescriptions, {
            ...prescriptionData,
            id: Math.random().toString(36).substr(2, 9),
            status: 'pending',
            createdAt: new Date().toISOString()
        }]
    })),

    dispensePrescription: (id, saleData) => set((state) => {
        // 1. Update Prescription Status
        const prescriptions = state.prescriptions.map(p =>
            p.id === id ? { ...p, status: 'dispensed' as const, dispensedAt: new Date().toISOString() } : p
        );

        // 2. Reduce Stock
        const medicines = state.medicines.map(med => {
            const soldItem = saleData.items.find(item => item.medicineId === med.id);
            if (soldItem) {
                return { ...med, currentStock: med.currentStock - soldItem.quantity };
            }
            return med;
        });

        // 3. Create Sale Record
        const newSale: PharmacySale = {
            ...saleData,
            id: Math.random().toString(36).substr(2, 9),
            createdAt: new Date().toISOString(),
            status: 'completed'
        };

        return { prescriptions, medicines, sales: [...state.sales, newSale] };
    }),

    getLowStockMedicines: () => {
        return get().medicines.filter(m => m.currentStock <= m.reorderLevel);
    },

    searchMedicines: (query) => {
        const q = query.toLowerCase();
        return get().medicines.filter(m =>
            m.name.toLowerCase().includes(q) ||
            m.genericName?.toLowerCase().includes(q)
        );
    }
}));

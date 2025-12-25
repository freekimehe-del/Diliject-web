
import { create } from 'zustand';
import { Department } from '@/types/department';

interface DepartmentState {
    departments: Department[];
    getDepartmentBySlug: (slug: string) => Department | undefined;
    addDepartment: (dept: Department) => void;
    updateDepartment: (id: string, dept: Partial<Department>) => void;
    deleteDepartment: (id: string) => void;
}

const initialDepartments: Department[] = [
    {
        id: 'dept-1',
        slug: 'orthopaedics',
        name: 'Orthopaedics',
        icon: 'Bone',
        tagline: 'Restoring Mobility, Enhancing Life',
        heroImage: 'https://images.pexels.com/photos/7446995/pexels-photo-7446995.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        overview: 'Our Orthopaedics department specializes in the diagnosis, correction, prevention, and treatment of patients with skeletal deformities.',
        diseasesTreated: ['Arthritis', 'Fractures', 'Spinal Deformities', 'Sports Injuries', 'Osteoporosis'],
        capabilities: ['Joint Replacement', 'Arthroscopy', 'Spine Surgery', 'Trauma Care'],
        services: ['Total Knee Replacement', 'Hip Replacement', 'Shoulder Surgery', 'Physiotherapy'],
        procedures: ['ACL Reconstruction', 'Meniscus Repair', 'Carpal Tunnel Release'],
        doctorIds: [],
        technology: [
            { name: 'Robotic Surgery System', description: 'For precise joint replacements' },
            { name: 'Digital X-Ray', description: 'High-resolution imaging' }
        ],
        patientCare: {
            protocols: ['Infection Control', 'Pain Management'],
            approach: 'Holistic rehabilitation focused',
            rehabSupport: 'Dedicated physio team'
        },
        contact: { phone: '+1234567890', whatsapp: '+1234567890', location: 'Block A, 1st Floor' }
    },
    {
        id: 'dept-2',
        slug: 'cardiology',
        name: 'Cardiology',
        icon: 'Heart',
        tagline: 'Advanced Heart Care for a Healthy Life',
        heroImage: 'https://images.pexels.com/photos/4386466/pexels-photo-4386466.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        overview: 'Comprehensive cardiac care ranging from preventive checks to complex interventions.',
        diseasesTreated: ['Coronary Artery Disease', 'Heart Failure', 'Arrhythmia', 'Hypertension'],
        capabilities: ['Interventional Cardiology', 'Electrophysiology', 'Non-invasive Cardiology'],
        services: ['Angiography', 'Angioplasty', 'Pacemaker Implantation', 'ECG & Echo'],
        procedures: ['Coronary Stenting', 'Ablation Therapy', 'Valve Replacement'],
        doctorIds: [],
        technology: [
            { name: 'Cath Lab', description: 'State-of-the-art flat panel cath lab' },
            { name: '3D Echocardiography', description: 'Advanced cardiac imaging' }
        ],
        patientCare: {
            protocols: ['Rapid Response', 'Chest Pain Pathway'],
            approach: 'Patient-first cardiac care',
            rehabSupport: 'Cardiac rehabilitation program'
        },
        contact: { phone: '+1234567891', whatsapp: '+1234567891', location: 'Block B, Ground Floor' }
    },
    {
        id: 'dept-3',
        slug: 'neurology',
        name: 'Neurology',
        icon: 'Brain',
        tagline: 'Expert Care for Brain and Spine',
        heroImage: 'https://images.pexels.com/photos/7298533/pexels-photo-7298533.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        overview: 'Specialized care for disorders of the nervous system including the brain, spinal cord, and nerves.',
        diseasesTreated: ['Stroke', 'Epilepsy', 'Migraine', 'Parkinsons Disease', 'Alzheimers'],
        capabilities: ['Neuro-imaging', 'Stroke Management', 'Epilepsy Monitoring'],
        services: ['EEG', 'EMG', 'Nerve Conduction Studies', 'Sleep Studies'],
        procedures: ['Thrombolysis', 'Botox for Migraine', 'Deep Brain Stimulation Management'],
        doctorIds: [],
        technology: [
            { name: '3T MRI', description: 'Detailed brain imaging' },
            { name: 'Video EEG', description: 'Long-term monitoring' }
        ],
        patientCare: {
            protocols: ['Stroke Code', 'Seizure Safety'],
            approach: 'Multidisciplinary neuro care',
            rehabSupport: 'Neuro-rehabilitation unit'
        },
        contact: { phone: '+1234567892', whatsapp: '+1234567892', location: 'Block C, 2nd Floor' }
    },
    {
        id: 'dept-4',
        slug: 'pediatrics',
        name: 'Pediatrics',
        icon: 'Baby',
        tagline: 'Compassionate Care for Your Little Ones',
        heroImage: 'https://images.pexels.com/photos/4546132/pexels-photo-4546132.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        overview: 'Complete healthcare for infants, children, and adolescents.',
        diseasesTreated: ['Infections', 'Asthma', 'Growth Disorders', 'Developmental Delays'],
        capabilities: ['NICU', 'PICU', 'Vaccination', 'Developmental Paediatrics'],
        services: ['Well-baby Clinics', 'Immunization', 'Nutrition Counseling'],
        procedures: ['Nebulization', 'Growth Monitoring', 'Emergency Care'],
        doctorIds: [],
        technology: [
            { name: 'Neonatal Ventilators', description: 'Advanced care for newborns' },
            { name: 'Phototherapy Units', description: 'Jaundice treatment' }
        ],
        patientCare: {
            protocols: ['Child-friendly Environment', 'Pain-free Procedures'],
            approach: 'Family-centered care',
            rehabSupport: 'Child development therapy'
        },
        contact: { phone: '+1234567893', whatsapp: '+1234567893', location: 'Block D, 1st Floor' }
    },
    {
        id: 'dept-5',
        slug: 'dermatology',
        name: 'Dermatology',
        icon: 'ScanFace',
        tagline: 'Radiant Skin, Expert Care',
        heroImage: 'https://images.pexels.com/photos/5938596/pexels-photo-5938596.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        overview: 'Specialized diagnosis and treatment of skin, hair, and nail disorders.',
        diseasesTreated: ['Acne', 'Eczema', 'Psoriasis', 'Skin Cancer', 'Hair Loss'],
        capabilities: ['Cosmetic Dermatology', 'Laser Therapy', 'Dermatopathology'],
        services: ['Skin Biopsy', 'Laser Hair Removal', 'Chemical Peels'],
        procedures: ['Mole Removal', 'Cryotherapy', 'Botox & Fillers'],
        doctorIds: [],
        technology: [
            { name: 'CO2 Laser', description: 'Resurfacing and scar treatment' },
            { name: 'Dermoscopy', description: 'Detailed skin examination' }
        ],
        patientCare: {
            protocols: ['Sterile Procedures', 'Privacy Assurance'],
            approach: 'Aesthetic and functional balance',
            rehabSupport: 'Scar management advice'
        },
        contact: { phone: '+1234567894', whatsapp: '+1234567894', location: 'Block A, 2nd Floor' }
    },
    {
        id: 'dept-6',
        slug: 'ophthalmology',
        name: 'Ophthalmology',
        icon: 'Eye',
        tagline: 'Better Vision for a Better Life',
        heroImage: 'https://images.pexels.com/photos/5996683/pexels-photo-5996683.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        overview: 'Advanced eye care providing treatment for a wide range of ocular conditions.',
        diseasesTreated: ['Cataracts', 'Glaucoma', 'Diabetic Retinopathy', 'Refractive Errors'],
        capabilities: ['Micro-incision Surgery', 'Laser Vision Correction', 'Retinal Surgery'],
        services: ['Vision Testing', 'Corneal Transplants', 'Pediatric Ophthalmology'],
        procedures: ['Phacoemulsification', 'LASIK', 'Vitrectomy'],
        doctorIds: [],
        technology: [
            { name: 'OCT Machine', description: 'Retinal imaging' },
            { name: 'Excimer Laser', description: 'Precision refractive surgery' }
        ],
        patientCare: {
            protocols: ['Day Care Surgery', 'Infection Prevention'],
            approach: 'Precision and safety',
            rehabSupport: 'Low vision aids'
        },
        contact: { phone: '+1234567895', whatsapp: '+1234567895', location: 'Block B, 2nd Floor' }
    },
    // Adding remaining departments with placeholder data for brevity but full structure
    ...['Rheumatology', 'Gastroenterology', 'Pulmonology', 'Nephrology', 'Urology', 'Endocrinology', 'Oncology', 'Psychiatry'].map((name, i) => ({
        id: `dept-${i + 7}`,
        slug: name.toLowerCase(),
        name: name,
        icon: 'Activity',
        tagline: `Expert ${name} Care`,
        heroImage: 'https://images.pexels.com/photos/263402/pexels-photo-263402.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        overview: `Specialized department for ${name} providing comprehensive diagnosis and treatment.`,
        diseasesTreated: ['Condition A', 'Condition B', 'Condition C'],
        capabilities: ['Advanced Diagnosis', 'Specialized Therapy'],
        services: ['Consultation', 'Monitoring', 'Surgery'],
        procedures: ['Procedure X', 'Procedure Y'],
        doctorIds: [],
        technology: [{ name: 'Modern Equipment', description: 'Latest technology for treatment' }],
        patientCare: { protocols: ['Standard Safety', 'Patient Comfort'], approach: 'Holistic care', rehabSupport: 'Post-treatment support' },
        contact: { phone: '+1234567899', whatsapp: '+1234567899', location: 'Main Building' }
    }))
];

export const useDepartmentStore = create<DepartmentState>((set, get) => ({
    departments: initialDepartments,
    getDepartmentBySlug: (slug) => get().departments.find(d => d.slug === slug),
    addDepartment: (dept) => set((state) => ({ departments: [...state.departments, dept] })),
    updateDepartment: (id, dept) => set((state) => ({
        departments: state.departments.map(d => d.id === id ? { ...d, ...dept } : d)
    })),
    deleteDepartment: (id) => set((state) => ({
        departments: state.departments.filter(d => d.id !== id)
    }))
}));

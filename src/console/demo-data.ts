/**
 * The made-up clinic behind every demo (ADR-023). Pure: no database, no clock
 * of its own, and the same seed always gives the same clinic, only moved so
 * that it ends today. Every name, number and amount is invented. Mobiles start
 * 00000, which can never be a real Indian number, so a message sent from a
 * demo can't reach a stranger.
 */

export const DEMO_CLINIC_NAME = 'Chairside Clinic Demo';
export const DEMO_DOMAIN = 'demo.chairside.invalid';

/** Small, fast, repeatable random numbers (mulberry32). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const FIRST_F = ['Aarti', 'Aditi', 'Aisha', 'Anjali', 'Anita', 'Bhavna', 'Chitra', 'Deepa', 'Divya', 'Esha', 'Farida', 'Gauri', 'Geeta', 'Harpreet', 'Ishita', 'Jyoti', 'Kavita', 'Kiran', 'Komal', 'Lakshmi', 'Lata', 'Madhuri', 'Manisha', 'Meenal', 'Mitali', 'Mumtaz', 'Nandini', 'Neha', 'Nikita', 'Nisha', 'Pallavi', 'Pooja', 'Preeti', 'Priyanka', 'Radhika', 'Rekha', 'Ritu', 'Ruchi', 'Sadhana', 'Sakshi', 'Sangeeta', 'Shabana', 'Shalini', 'Shreya', 'Smita', 'Sonal', 'Sunita', 'Swati', 'Tanvi', 'Teresa', 'Urmila', 'Vaishali', 'Vidya', 'Yamini', 'Zoya'];
export const FIRST_M = ['Aakash', 'Abhijit', 'Ajay', 'Akhil', 'Amit', 'Anand', 'Aniket', 'Arjun', 'Ashok', 'Balwinder', 'Bharat', 'Chetan', 'Dattatray', 'Deepak', 'Dinesh', 'Faisal', 'Ganesh', 'Girish', 'Harish', 'Hemant', 'Imran', 'Irfan', 'Jatin', 'Joseph', 'Karan', 'Kunal', 'Lalit', 'Mahesh', 'Manoj', 'Mihir', 'Mohan', 'Nilesh', 'Nikhil', 'Omkar', 'Pankaj', 'Parag', 'Prakash', 'Pratik', 'Rahul', 'Rajesh', 'Rakesh', 'Ramesh', 'Rohan', 'Sachin', 'Sameer', 'Sandeep', 'Sanjay', 'Santosh', 'Shantanu', 'Siddharth', 'Subodh', 'Sunil', 'Suresh', 'Tushar', 'Uday', 'Varun', 'Vijay', 'Vikram', 'Vinod', 'Yusuf'];
export const SURNAMES = ['Agarwal', 'Ansari', 'Bansal', 'Bhat', 'Bhosale', 'Chandran', 'Chatterjee', 'Chavan', 'Dange', 'Das', 'Deshmukh', 'Deshpande', 'Dhillon', 'DSouza', 'Fernandes', 'Gaikwad', 'Ghosh', 'Gokhale', 'Gupta', 'Iyer', 'Jadhav', 'Jain', 'Joshi', 'Kale', 'Kamble', 'Kapoor', 'Khan', 'Kulkarni', 'Kumar', 'Malhotra', 'Mane', 'Mehta', 'Menon', 'More', 'Mukherjee', 'Naik', 'Nair', 'Pandey', 'Patel', 'Pathak', 'Patil', 'Pawar', 'Pillai', 'Rane', 'Rao', 'Reddy', 'Sawant', 'Saxena', 'Shah', 'Shaikh', 'Sharma', 'Shetty', 'Shinde', 'Singh', 'Sinha', 'Thakur', 'Thomas', 'Tiwari', 'Verma', 'Yadav'];

/** What the demo clinic charges, in rupees. Invented; not a guide to real prices. */
export const DEMO_PRICES: Record<string, number> = {
  CONS: 500, FUP: 200, IOPA: 250, OPG: 700, SCAL: 1500, DEEP: 2500, GING: 6000, FLUO: 900, SEAL: 800, PULP: 3500, SSC: 3000, SPAC: 4500, GIC: 1000, COMP: 1800, TEMP: 500, RCTF: 4500, RCTM: 6500, RERC: 8000, POST: 3000, EXTS: 1200, EXTD: 2500, WISD: 7500, CMET: 3500, CPFM: 5500, CZIR: 11000, VENR: 12000, RECE: 600, RPD: 6000, CD: 28000, DREP: 1500, IMPL: 18000, IMPF: 14000, IMPC: 12000, BONE: 9000, BRAM: 38000, BRAC: 52000, BRAJ: 500, RETN: 4000, WHIT: 9000, NGRD: 5000, TBRU: 90, MWSH: 185,
};

export interface DemoStaff {
  key: 'ananya' | 'kabir' | 'sneha' | 'farhan' | 'priya' | 'rohit' | 'meera' | 'iyer';
  fullName: string;
  email: string;
  role: 'owner' | 'associate_doctor' | 'doctor' | 'front_desk' | 'branch_manager' | 'accountant';
  branches: ('BAN' | 'KOT')[] | null;
  /** Shown when making a demo link. */
  blurb: string;
}
const at = (n: string) => `${n}@${DEMO_DOMAIN}`;
export const DEMO_STAFF: readonly DemoStaff[] = [
  { key: 'ananya', fullName: 'Dr. Ananya Rao', email: at('owner'), role: 'owner', branches: null, blurb: 'Owner. Sees everything, in both branches' },
  { key: 'priya', fullName: 'Priya Nair', email: at('desk'), role: 'front_desk', branches: ['BAN'], blurb: 'Front desk, Baner. Bills, payments, waiting room, day close' },
  { key: 'kabir', fullName: 'Dr. Kabir Menon', email: at('doctor'), role: 'associate_doctor', branches: ['BAN'], blurb: 'Doctor, Baner. Plans and prescriptions' },
  { key: 'iyer', fullName: 'S. Iyer (CA)', email: at('ca'), role: 'accountant', branches: null, blurb: 'Accountant. Reports only' },
  { key: 'meera', fullName: 'Meera Joshi', email: at('manager'), role: 'branch_manager', branches: ['BAN'], blurb: 'Branch manager, Baner' },
  { key: 'rohit', fullName: 'Rohit Pawar', email: at('desk2'), role: 'front_desk', branches: ['KOT'], blurb: 'Front desk, Kothrud' },
  { key: 'sneha', fullName: 'Dr. Sneha Kulkarni', email: at('ortho'), role: 'associate_doctor', branches: ['BAN', 'KOT'], blurb: 'Visiting braces specialist' },
  { key: 'farhan', fullName: 'Dr. Farhan Shaikh', email: at('doctor2'), role: 'associate_doctor', branches: ['KOT'], blurb: 'Doctor, Kothrud' },
];

export type DoctorKey = 'ananya' | 'kabir' | 'sneha' | 'farhan';
/** Mon=1 … Sat=6, Sun=7. No doctor is ever in two places at once. */
export const DEMO_HOURS: Record<DoctorKey, Partial<Record<'BAN' | 'KOT', { days: number[]; from: string; to: string }>>> = {
  ananya: { BAN: { days: [1, 3, 5], from: '10:00', to: '18:00' }, KOT: { days: [2, 4, 6], from: '10:00', to: '18:00' } },
  kabir: { BAN: { days: [1, 2, 3, 4, 5, 6], from: '10:00', to: '19:00' } },
  sneha: { BAN: { days: [2, 6], from: '11:00', to: '18:00' }, KOT: { days: [1, 4], from: '11:00', to: '18:00' } },
  farhan: { KOT: { days: [1, 2, 3, 4, 5, 6], from: '10:00', to: '19:00' } },
};

export interface Work {
  code: string;
  tooth?: string;
  qty?: number;
  /** Percent off this line. */
  off?: number;
}
/** One visit in a course of treatment, `gap` days after the one before. */
export interface Step {
  gap: number;
  work: Work[];
  reason: string;
  /** What the patient pays that day: all of it, a share, nothing, or a fixed instalment in rupees. */
  pays?: 'all' | 'half' | 'later' | number;
  rx?: 'extraction' | 'rootcanal' | 'pain' | 'gum';
  recall?: { days: number; kind: 'checkup' | 'cleaning' | 'review' };
}
export interface Journey {
  weight: number;
  who: DoctorKey[] | 'any';
  /** A written treatment plan for steps after the first. */
  plan?: string;
  ages: [number, number];
  steps: Step[];
}

const clean = { days: 182, kind: 'cleaning' } as const;
export const JOURNEYS: readonly Journey[] = [
  { weight: 16, who: 'any', ages: [18, 70], steps: [{ gap: 0, work: [{ code: 'CONS' }, { code: 'SCAL' }], reason: 'Cleaning', recall: clean }] },
  { weight: 7, who: 'any', ages: [16, 65], steps: [{ gap: 0, work: [{ code: 'SCAL' }, { code: 'MWSH' }], reason: 'Cleaning', recall: clean }] },
  { weight: 9, who: 'any', ages: [14, 60], steps: [{ gap: 0, work: [{ code: 'CONS' }, { code: 'IOPA' }, { code: 'COMP', tooth: 'M' }], reason: 'Tooth pain' }] },
  { weight: 5, who: 'any', ages: [20, 75], steps: [{ gap: 0, work: [{ code: 'CONS' }], reason: 'Check-up', recall: { days: 182, kind: 'checkup' } }] },
  { weight: 5, who: 'any', ages: [22, 70], steps: [{ gap: 0, work: [{ code: 'CONS' }, { code: 'IOPA' }], reason: 'Tooth pain', rx: 'pain' }, { gap: 3, work: [{ code: 'EXTS', tooth: 'M' }], reason: 'Extraction', rx: 'extraction' }] },
  {
    weight: 11, who: ['kabir', 'ananya', 'farhan'], ages: [22, 68], plan: 'Root canal and crown',
    steps: [
      { gap: 0, work: [{ code: 'CONS' }, { code: 'IOPA' }], reason: 'Tooth pain', rx: 'rootcanal' },
      { gap: 3, work: [{ code: 'RCTM', tooth: 'M' }], reason: 'Root canal', pays: 'half' },
      { gap: 7, work: [{ code: 'POST', tooth: 'M' }], reason: 'Post and core', pays: 'all' },
      { gap: 9, work: [{ code: 'CZIR', tooth: 'M' }], reason: 'Crown', pays: 'all' },
    ],
  },
  {
    weight: 5, who: ['kabir', 'farhan'], ages: [25, 60], plan: 'Root canal, front tooth',
    steps: [
      { gap: 0, work: [{ code: 'CONS' }, { code: 'IOPA' }], reason: 'Broken tooth' },
      { gap: 2, work: [{ code: 'RCTF', tooth: 'F' }], reason: 'Root canal', rx: 'rootcanal' },
      { gap: 10, work: [{ code: 'CPFM', tooth: 'F' }], reason: 'Crown', pays: 'half' },
    ],
  },
  { weight: 4, who: ['ananya', 'farhan'], ages: [18, 40], steps: [{ gap: 0, work: [{ code: 'CONS' }, { code: 'OPG' }], reason: 'Wisdom tooth', rx: 'pain' }, { gap: 5, work: [{ code: 'WISD', tooth: 'W' }], reason: 'Wisdom tooth removal', rx: 'extraction', recall: { days: 7, kind: 'review' } }] },
  { weight: 4, who: ['ananya'], ages: [30, 65], plan: 'Gum treatment', steps: [{ gap: 0, work: [{ code: 'CONS' }, { code: 'OPG' }], reason: 'Bleeding gums', rx: 'gum' }, { gap: 6, work: [{ code: 'DEEP', qty: 2 }], reason: 'Deep cleaning', pays: 'all' }, { gap: 8, work: [{ code: 'DEEP', qty: 2 }], reason: 'Deep cleaning', pays: 'later', recall: { days: 91, kind: 'cleaning' } }] },
  {
    weight: 4, who: ['ananya'], ages: [35, 72], plan: 'Implant',
    steps: [
      { gap: 0, work: [{ code: 'CONS' }, { code: 'OPG' }], reason: 'Missing tooth' },
      { gap: 8, work: [{ code: 'IMPL', tooth: 'M' }, { code: 'IMPF', tooth: 'M' }], reason: 'Implant', pays: 25000, rx: 'extraction' },
      { gap: 75, work: [{ code: 'IMPC', tooth: 'M' }], reason: 'Crown on implant', pays: 'half' },
    ],
  },
  {
    weight: 6, who: ['sneha'], ages: [12, 28], plan: 'Braces',
    steps: [
      { gap: 0, work: [{ code: 'CONS' }, { code: 'OPG' }], reason: 'Braces enquiry' },
      { gap: 9, work: [{ code: 'BRAM' }], reason: 'Braces fitting', pays: 15000 },
      { gap: 28, work: [{ code: 'BRAJ' }], reason: 'Braces visit', pays: 5000 },
      { gap: 28, work: [{ code: 'BRAJ' }], reason: 'Braces visit', pays: 5000 },
      { gap: 28, work: [{ code: 'BRAJ' }], reason: 'Braces visit', pays: 5000 },
    ],
  },
  { weight: 5, who: ['farhan', 'kabir'], ages: [4, 11], steps: [{ gap: 0, work: [{ code: 'CONS' }, { code: 'FLUO' }], reason: 'Child check-up', recall: { days: 182, kind: 'checkup' } }] },
  { weight: 3, who: ['farhan', 'kabir'], ages: [4, 9], plan: 'Milk tooth treatment', steps: [{ gap: 0, work: [{ code: 'CONS' }, { code: 'IOPA' }], reason: 'Child tooth pain' }, { gap: 2, work: [{ code: 'PULP', tooth: 'C' }], reason: 'Milk tooth treatment' }, { gap: 6, work: [{ code: 'SSC', tooth: 'C' }], reason: 'Child crown' }] },
  { weight: 3, who: ['ananya', 'kabir'], ages: [22, 45], steps: [{ gap: 0, work: [{ code: 'CONS' }], reason: 'Whitening enquiry' }, { gap: 4, work: [{ code: 'WHIT', off: 10 }], reason: 'Whitening' }] },
  { weight: 2, who: ['farhan', 'ananya'], ages: [60, 82], plan: 'Complete denture', steps: [{ gap: 0, work: [{ code: 'CONS' }], reason: 'Dentures' }, { gap: 5, work: [{ code: 'CD', off: 5 }], reason: 'Denture', pays: 'half' }, { gap: 14, work: [{ code: 'FUP' }], reason: 'Denture check', pays: 6000 }] },
  { weight: 4, who: 'any', ages: [20, 70], steps: [{ gap: 0, work: [{ code: 'RECE', tooth: 'M' }, { code: 'TBRU' }], reason: 'Loose crown' }] },
  { weight: 3, who: 'any', ages: [25, 60], steps: [{ gap: 0, work: [{ code: 'GIC', tooth: 'M' }, { code: 'GIC', tooth: 'M' }], reason: 'Fillings' }] },
];

export const DEMO_RX: Record<NonNullable<Step['rx']>, { complaint: string; advice: string; medicines: string[] }> = {
  extraction: { complaint: 'Tooth removed today', advice: 'Bite on the gauze for 45 minutes. No rinsing or spitting today. Soft, cool food. Call us if bleeding doesn’t stop.', medicines: ['Amoxicillin', 'Aceclofenac + Paracetamol', 'Pantoprazole'] },
  rootcanal: { complaint: 'Pain on biting', advice: 'Avoid chewing on this side until the crown is fixed.', medicines: ['Aceclofenac + Paracetamol', 'Pantoprazole'] },
  pain: { complaint: 'Tooth pain for a few days', advice: 'Warm salt water rinses. Come back on the date given even if the pain goes.', medicines: ['Ibuprofen', 'Pantoprazole'] },
  gum: { complaint: 'Bleeding while brushing', advice: 'Brush gently twice a day with a soft brush. Clean between the teeth daily.', medicines: ['Chlorhexidine'] },
};
export const DEMO_ALLERGIES = ['Penicillin', 'Sulfa drugs', 'Aspirin', 'Latex'];
export const DEMO_REFERRALS: [string, number][] = [['Patient referral', 34], ['Google', 26], ['Walk-in', 16], ['Doctor referral', 9], ['Instagram', 8], ['Signboard', 7]];

export const DEMO_STOCK: { name: string; kind: 'supply' | 'medicine'; unit: string; reorder: number; start: number; weekly: number; cost: number; sells?: string; expiresIn?: number }[] = [
  { name: 'Gloves, medium', kind: 'supply', unit: 'box', reorder: 6, start: 40, weekly: 3, cost: 310 },
  { name: 'Face masks', kind: 'supply', unit: 'box', reorder: 4, start: 22, weekly: 2, cost: 140 },
  { name: 'Lignocaine cartridges', kind: 'supply', unit: 'box', reorder: 3, start: 18, weekly: 1, cost: 620, expiresIn: 38 },
  { name: 'Composite syringe, A2', kind: 'supply', unit: 'syringe', reorder: 4, start: 16, weekly: 1, cost: 1150, expiresIn: 210 },
  { name: 'Suction tips', kind: 'supply', unit: 'pack', reorder: 5, start: 17, weekly: 1, cost: 180 },
  { name: 'Alginate', kind: 'supply', unit: 'pack', reorder: 3, start: 14, weekly: 1, cost: 420, expiresIn: 160 },
  { name: 'Gutta percha points', kind: 'supply', unit: 'box', reorder: 2, start: 15, weekly: 1, cost: 260 },
  { name: 'Toothbrush', kind: 'supply', unit: 'piece', reorder: 12, start: 90, weekly: 0, cost: 45, sells: 'TBRU' },
  { name: 'Mouthwash', kind: 'supply', unit: 'bottle', reorder: 10, start: 110, weekly: 0, cost: 105, sells: 'MWSH', expiresIn: 300 },
];
export const DEMO_CASH_OUT = ['Courier to the lab', 'Drinking water cans', 'Tea and milk', 'Stationery', 'Auto fare, lab pick-up', 'Cleaning supplies'];

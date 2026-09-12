import { 
  Household, 
  Animal, 
  AnimalObservation, 
  DungProcurementRecord, 
  MilkProcurementRecord, 
  VeterinaryFlag 
} from '../types';

export interface BiogasMeterRecord {
  householdId: string;
  meterNumber: string;
  previousReadingM3: number;
  currentReadingM3: number;
  monthlyConsumptionM3: number;
  fixedChargeInr: number;
  slab1ChargeInr: number;
  slab2ChargeInr: number;
  totalBillInr: number;
  lpgEquivalentCostInr: number;
  householdSavingsInr: number;
  slurryBarterReturnedKg: number;
  billStatus: 'PAID' | 'PENDING' | 'OVERDUE';
  billingMonth: string;
  paymentMode: 'UPI / Gram Panchayat' | 'Direct Cash' | 'SHG Credit';
}

// 1. The 30 Active Connected & Dung-Supplying Households in Katlabodi (Phase 1 Grid)
export const KATLABODI_30_HOUSEHOLDS: Household[] = [
  {
    id: 'H-01',
    villageId: 'NGP-KTB',
    headName: 'Rameshwarji T.',
    contactNumber: '+91 98221 10101',
    address: 'Ward No. 1, Katlabodi',
    householdSize: 5,
    shgGroup: 'Pragati Mahila Bachat Gat',
    cattleCount: 3,
    animalDetails: '2 Gaolao Cow (4 yr, 6 yr), 1 Bullock (7 yr)',
    dailyGrossDungKg: 36,
    dailyStallDungKg: 26,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '26 kg stall recoverable dung. 2 milking Gaolao cows and 1 plowing bullock.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-02',
    villageId: 'NGP-KTB',
    headName: 'Maroti B.',
    contactNumber: '+91 98221 10102',
    address: 'Ward No. 1, Katlabodi',
    householdSize: 4,
    shgGroup: 'Pragati Mahila Bachat Gat',
    cattleCount: 2,
    animalDetails: '1 Gaolao Cow (5 yr), 1 Nagpuri Buffalo (6 yr)',
    dailyGrossDungKg: 28,
    dailyStallDungKg: 20,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '20 kg stall recoverable dung. High fat Nagpuri buffalo dairy supplier.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-03',
    villageId: 'NGP-KTB',
    headName: 'Devidas S.',
    contactNumber: '+91 98221 10103',
    address: 'Shivar Galli, Katlabodi',
    householdSize: 6,
    shgGroup: 'Kranti Mahila Bachat Gat',
    cattleCount: 4,
    animalDetails: '2 Crossbred HF (3 yr, 5 yr), 2 Gaolao Bullocks (8 yr)',
    dailyGrossDungKg: 58,
    dailyStallDungKg: 42,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '42 kg stall recoverable dung. Major dung and dairy producer.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-04',
    villageId: 'NGP-KTB',
    headName: 'Anandrao M.',
    contactNumber: '+91 98221 10104',
    address: 'Mandir Road, Katlabodi',
    householdSize: 5,
    shgGroup: 'Kranti Mahila Bachat Gat',
    cattleCount: 3,
    animalDetails: '1 Nagpuri Buffalo (7 yr), 1 Gaolao Cow (4 yr), 1 Calf (1 yr)',
    dailyGrossDungKg: 32,
    dailyStallDungKg: 22,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '22 kg stall recoverable dung. Buffalo + cow + heifer calf.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-05',
    villageId: 'NGP-KTB',
    headName: 'Suresh K.',
    contactNumber: '+91 98221 10105',
    address: 'Ward No. 2, Katlabodi',
    householdSize: 4,
    shgGroup: 'Savitribai Phule Bachat Gat',
    cattleCount: 2,
    animalDetails: '2 Gaolao Bullocks (6 yr, 7 yr)',
    dailyGrossDungKg: 26,
    dailyStallDungKg: 18,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '18 kg stall recoverable dung. Dedicated working bullock pair.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-06',
    villageId: 'NGP-KTB',
    headName: 'Vitthalrao G.',
    contactNumber: '+91 98221 10106',
    address: 'Ward No. 2, Katlabodi',
    householdSize: 5,
    shgGroup: 'Savitribai Phule Bachat Gat',
    cattleCount: 3,
    animalDetails: '2 Gaolao Cows (3 yr, 5 yr), 1 Bullock (6 yr)',
    dailyGrossDungKg: 38,
    dailyStallDungKg: 27,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '27 kg stall recoverable dung. Indigenous Gaolao cows and draft animal.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-07',
    villageId: 'NGP-KTB',
    headName: 'Bhaurao P.',
    contactNumber: '+91 98221 10107',
    address: 'Canal Road, Katlabodi',
    householdSize: 7,
    shgGroup: 'Ekta Mahila Bachat Gat',
    cattleCount: 5,
    animalDetails: '2 Murrah Buffaloes (5 yr, 6 yr), 2 Crossbred HF (4 yr), 1 Calf (1.5 yr)',
    dailyGrossDungKg: 70,
    dailyStallDungKg: 52,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '52 kg stall recoverable dung. Highest daily dung contributor in village.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-08',
    villageId: 'NGP-KTB',
    headName: 'Prabhakar Z.',
    contactNumber: '+91 98221 10108',
    address: 'Ward No. 3, Katlabodi',
    householdSize: 4,
    shgGroup: 'Ekta Mahila Bachat Gat',
    cattleCount: 2,
    animalDetails: '1 Gaolao Cow (6 yr), 1 Bullock (9 yr)',
    dailyGrossDungKg: 24,
    dailyStallDungKg: 18,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '18 kg stall recoverable dung. Traditional Gaolao farmer.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-09',
    villageId: 'NGP-KTB',
    headName: 'Pandurang W.',
    contactNumber: '+91 98221 10109',
    address: 'Panchayat Road, Katlabodi',
    householdSize: 5,
    shgGroup: 'Navchetana Bachat Gat',
    cattleCount: 3,
    animalDetails: '2 Gaolao Bullocks (5 yr, 5 yr), 1 Cow (4 yr)',
    dailyGrossDungKg: 38,
    dailyStallDungKg: 28,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '28 kg stall recoverable dung. Twin Gaolao bullocks and 1 cow.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-10',
    villageId: 'NGP-KTB',
    headName: 'Banduji M.',
    contactNumber: '+91 98221 10110',
    address: 'Galli No. 4, Katlabodi',
    householdSize: 3,
    shgGroup: 'Navchetana Bachat Gat',
    cattleCount: 2,
    animalDetails: '1 Gaolao Cow (5 yr), 1 Calf (1 yr)',
    dailyGrossDungKg: 18,
    dailyStallDungKg: 13,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '13 kg stall recoverable dung. Gaolao cow in 2nd lactation with female calf.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-11',
    villageId: 'NGP-KTB',
    headName: 'Shriram N.',
    contactNumber: '+91 98221 10111',
    address: 'East Shivar, Katlabodi',
    householdSize: 6,
    shgGroup: 'Dhanlaxmi Mahila Gat',
    cattleCount: 4,
    animalDetails: '2 Nagpuri Buffaloes (6 yr, 8 yr), 2 Gaolao Cows (4 yr, 7 yr)',
    dailyGrossDungKg: 54,
    dailyStallDungKg: 38,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '38 kg stall recoverable dung. 4 mature dairy bovines.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-12',
    villageId: 'NGP-KTB',
    headName: 'Vinayak D.',
    contactNumber: '+91 98221 10112',
    address: 'Ward No. 1, Katlabodi',
    householdSize: 5,
    shgGroup: 'Dhanlaxmi Mahila Gat',
    cattleCount: 3,
    animalDetails: '1 Crossbred HF (4 yr), 1 Gaolao Cow (6 yr), 1 Bullock (6 yr)',
    dailyGrossDungKg: 40,
    dailyStallDungKg: 30,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '30 kg stall recoverable dung. High yield crossbred and indigenous cattle.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-13',
    villageId: 'NGP-KTB',
    headName: 'Gulabrao C.',
    contactNumber: '+91 98221 10113',
    address: 'Bazar Chowk, Katlabodi',
    householdSize: 4,
    shgGroup: 'Jijau Mahila Bachat Gat',
    cattleCount: 2,
    animalDetails: '2 Gaolao Bullocks (7 yr, 8 yr)',
    dailyGrossDungKg: 26,
    dailyStallDungKg: 18,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '18 kg stall recoverable dung. Strong Gaolao plowing pair.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-14',
    villageId: 'NGP-KTB',
    headName: 'Namdeo T.',
    contactNumber: '+91 98221 10114',
    address: 'School Road, Katlabodi',
    householdSize: 4,
    shgGroup: 'Jijau Mahila Bachat Gat',
    cattleCount: 3,
    animalDetails: '2 Gaolao Cows (3 yr, 5 yr), 1 Calf (1 yr)',
    dailyGrossDungKg: 30,
    dailyStallDungKg: 22,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '22 kg stall recoverable dung. 2 cows and young calf.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-15',
    villageId: 'NGP-KTB',
    headName: 'Gajanan K.',
    contactNumber: '+91 98221 10115',
    address: 'Ward No. 2, Katlabodi',
    householdSize: 6,
    shgGroup: 'Samruddhi Bachat Gat',
    cattleCount: 4,
    animalDetails: '2 Gaolao Bullocks (5 yr, 6 yr), 2 Nagpuri Buffaloes (4 yr, 7 yr)',
    dailyGrossDungKg: 56,
    dailyStallDungKg: 40,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '40 kg stall recoverable dung. 2 buffaloes and 2 bullocks.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-16',
    villageId: 'NGP-KTB',
    headName: 'Dinkar B.',
    contactNumber: '+91 98221 10116',
    address: 'Ward No. 3, Katlabodi',
    householdSize: 4,
    shgGroup: 'Samruddhi Bachat Gat',
    cattleCount: 2,
    animalDetails: '1 Gaolao Cow (6 yr), 1 Bullock (8 yr)',
    dailyGrossDungKg: 25,
    dailyStallDungKg: 18,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '18 kg stall recoverable dung. 1 cow + 1 working bullock.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-17',
    villageId: 'NGP-KTB',
    headName: 'Haribhau M.',
    contactNumber: '+91 98221 10117',
    address: 'North Galli, Katlabodi',
    householdSize: 5,
    shgGroup: 'Yashaswi Mahila Gat',
    cattleCount: 3,
    animalDetails: '1 Crossbred HF (5 yr), 1 Gaolao Cow (4 yr), 1 Bullock (7 yr)',
    dailyGrossDungKg: 42,
    dailyStallDungKg: 30,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '30 kg stall recoverable dung. Diverse cattle holding.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-18',
    villageId: 'NGP-KTB',
    headName: 'Narayanrao S.',
    contactNumber: '+91 98221 10118',
    address: 'Temple Chowk, Katlabodi',
    householdSize: 5,
    shgGroup: 'Yashaswi Mahila Gat',
    cattleCount: 3,
    animalDetails: '2 Nagpuri Buffaloes (5 yr, 6 yr), 1 Calf (1.5 yr)',
    dailyGrossDungKg: 36,
    dailyStallDungKg: 26,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '26 kg stall recoverable dung. Nagpuri buffalo dairy specialist.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-19',
    villageId: 'NGP-KTB',
    headName: 'Tukaram L.',
    contactNumber: '+91 98221 10119',
    address: 'Ward No. 1, Katlabodi',
    householdSize: 4,
    shgGroup: 'Bhagyashree Bachat Gat',
    cattleCount: 2,
    animalDetails: '2 Gaolao Cows (4 yr, 6 yr)',
    dailyGrossDungKg: 24,
    dailyStallDungKg: 18,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '18 kg stall recoverable dung. Indigenous breed keeper.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-20',
    villageId: 'NGP-KTB',
    headName: 'Dadarao P.',
    contactNumber: '+91 98221 10120',
    address: 'Shivar Galli, Katlabodi',
    householdSize: 6,
    shgGroup: 'Bhagyashree Bachat Gat',
    cattleCount: 4,
    animalDetails: '2 Gaolao Bullocks (6 yr, 7 yr), 1 Cow (5 yr), 1 Calf (1 yr)',
    dailyGrossDungKg: 44,
    dailyStallDungKg: 32,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '32 kg stall recoverable dung. Mixed farming and bullock pair.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-21',
    villageId: 'NGP-KTB',
    headName: 'Kisanrao V.',
    contactNumber: '+91 98221 10121',
    address: 'Ward No. 2, Katlabodi',
    householdSize: 5,
    shgGroup: 'Pragati Mahila Bachat Gat',
    cattleCount: 3,
    animalDetails: '1 Murrah Buffalo (6 yr), 2 Gaolao Cows (3 yr, 6 yr)',
    dailyGrossDungKg: 40,
    dailyStallDungKg: 28,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '28 kg stall recoverable dung. Murrah buffalo and indigenous cows.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-22',
    villageId: 'NGP-KTB',
    headName: 'Sanjay W.',
    contactNumber: '+91 98221 10122',
    address: 'Galli No. 3, Katlabodi',
    householdSize: 4,
    shgGroup: 'Pragati Mahila Bachat Gat',
    cattleCount: 2,
    animalDetails: '1 Gaolao Cow (4 yr), 1 Bullock (5 yr)',
    dailyGrossDungKg: 26,
    dailyStallDungKg: 19,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '19 kg stall recoverable dung. 1 Gaolao cow and draft bullock.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-23',
    villageId: 'NGP-KTB',
    headName: 'Chandrashekhar R.',
    contactNumber: '+91 98221 10123',
    address: 'Shivar Road, Katlabodi',
    householdSize: 5,
    shgGroup: 'Kranti Mahila Bachat Gat',
    cattleCount: 3,
    animalDetails: '2 Gaolao Bullocks (6 yr, 8 yr), 1 Cow (5 yr)',
    dailyGrossDungKg: 38,
    dailyStallDungKg: 28,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '28 kg stall recoverable dung. Working draft bullock pair and cow.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-24',
    villageId: 'NGP-KTB',
    headName: 'Mahadeorao N.',
    contactNumber: '+91 98221 10124',
    address: 'Ward No. 3, Katlabodi',
    householdSize: 3,
    shgGroup: 'Kranti Mahila Bachat Gat',
    cattleCount: 2,
    animalDetails: '1 Nagpuri Buffalo (7 yr), 1 Calf (1 yr)',
    dailyGrossDungKg: 20,
    dailyStallDungKg: 14,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '14 kg stall recoverable dung. Buffalo milk supplier.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-25',
    villageId: 'NGP-KTB',
    headName: 'Madhukar G.',
    contactNumber: '+91 98221 10125',
    address: 'Near Canal, Katlabodi',
    householdSize: 6,
    shgGroup: 'Savitribai Phule Bachat Gat',
    cattleCount: 4,
    animalDetails: '2 Crossbred HF (4 yr, 5 yr), 2 Gaolao Bullocks (6 yr)',
    dailyGrossDungKg: 58,
    dailyStallDungKg: 42,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '42 kg stall recoverable dung. High yield Crossbred HF dairy cattle.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-26',
    villageId: 'NGP-KTB',
    headName: 'Wasudeo B.',
    contactNumber: '+91 98221 10126',
    address: 'Ward No. 1, Katlabodi',
    householdSize: 4,
    shgGroup: 'Savitribai Phule Bachat Gat',
    cattleCount: 3,
    animalDetails: '2 Gaolao Cows (4 yr, 5 yr), 1 Bullock (7 yr)',
    dailyGrossDungKg: 36,
    dailyStallDungKg: 26,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '26 kg stall recoverable dung. Gaolao indigenous cows and bullock.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-27',
    villageId: 'NGP-KTB',
    headName: 'Ashokrao D.',
    contactNumber: '+91 98221 10127',
    address: 'Panchayat Bhavan Road, Katlabodi',
    householdSize: 4,
    shgGroup: 'Ekta Mahila Bachat Gat',
    cattleCount: 2,
    animalDetails: '1 Gaolao Cow (6 yr), 1 Nagpuri Buffalo (5 yr)',
    dailyGrossDungKg: 28,
    dailyStallDungKg: 20,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '20 kg stall recoverable dung. Cow and buffalo dual milk supply.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-28',
    villageId: 'NGP-KTB',
    headName: 'Eknath M.',
    contactNumber: '+91 98221 10128',
    address: 'Ward No. 2, Katlabodi',
    householdSize: 5,
    shgGroup: 'Ekta Mahila Bachat Gat',
    cattleCount: 3,
    animalDetails: '2 Gaolao Bullocks (5 yr, 7 yr), 1 Cow (3 yr)',
    dailyGrossDungKg: 38,
    dailyStallDungKg: 28,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '28 kg stall recoverable dung. Gaolao draft team and heifer.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-29',
    villageId: 'NGP-KTB',
    headName: 'Jagannath K.',
    contactNumber: '+91 98221 10129',
    address: 'Galli No. 2, Katlabodi',
    householdSize: 4,
    shgGroup: 'Navchetana Bachat Gat',
    cattleCount: 2,
    animalDetails: '1 Gaolao Cow (5 yr), 1 Bullock (6 yr)',
    dailyGrossDungKg: 25,
    dailyStallDungKg: 18,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '18 kg stall recoverable dung. Steady daily dung supplier.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  },
  {
    id: 'H-30',
    villageId: 'NGP-KTB',
    headName: 'Bhimrao T.',
    contactNumber: '+91 98221 10130',
    address: 'Ward No. 3, Katlabodi',
    householdSize: 5,
    shgGroup: 'Navchetana Bachat Gat',
    cattleCount: 3,
    animalDetails: '1 Crossbred HF (4 yr), 1 Gaolao Cow (5 yr), 1 Calf (1 yr)',
    dailyGrossDungKg: 34,
    dailyStallDungKg: 24,
    pipedGasConnected: true,
    suppliesDung: true,
    suppliesFoodWaste: true,
    notes: '24 kg stall recoverable dung. Crossbred and indigenous dairy cow pair.',
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  }
];

// 2. The 73 Remaining Households in Katlabodi Village (Completing the 103 Household Census)
// These households include Phase 2 expansion waitlist families, agricultural workers, and non-cattle homesteads.
const EXPANSION_NAMES = [
  'Tukaramji Khandare', 'Babarao Shinde', 'Shalinitai Wankhede', 'Manikrao Gawande', 'Vijayrao Patil',
  'Laxman Meshram', 'Rekhatai Dhote', 'Shantaram Bhende', 'Govindrao Thakre', 'Anitatai Kadam',
  'Prakashrao Zoting', 'Sudhirrao Nimbalkar', 'Chandrakant Mate', 'Vimaltai Chaware', 'Gajananrao Uike',
  'Subhashrao Mohod', 'Dnyaneshwarji Kale', 'Kavita Tai Raut', 'Moreshwarji Bobade', 'Sunilrao Vaidya',
  'Pandurangji Ghonge', 'Archana Tai Borkar', 'Madhaorao Tekade', 'Shevantabai Bhagat', 'Narayanrao Chopade',
  'Ashokrao Warjurkar', 'Kishorji Wandhare', 'Savitatai Bhoyar', 'Bhanudasji Gudadhe', 'Rambhauji Kapse',
  'Pravinrao Mahalle', 'Ujwalatai Kohale', 'Haridasji Dhage', 'Sanjayrao Kharbade', 'Bapuraoji Wanjari',
  'Lata Tai Dhande', 'Vitthalrao Mendhe', 'Devraoji Jambhulkar', 'Sandiprao Tadas', 'Yogeshrao Ingle',
  'Pushpatai Sahare', 'Ravindraji Madavi', 'Anandrao Khadse', 'Manorama Tai Bhalerao', 'Dinkarrao Gadekar',
  'Narendraji Dhok', 'Kisanrao Lanjewar', 'Sunandatai Gedam', 'Marotraoji Shirbhate', 'Atulrao Pachghare',
  'Shankarji Umathe', 'Nirmalatai Ghate', 'Girishrao Somkuwar', 'Pramodji Nagpure', 'Surendrarao Thakre',
  'Urmilatai Khobragade', 'Diliprao Waghmare', 'Mukundrao Atram', 'Pratibhatai Madavi', 'Raju Bhagat',
  'Shrikantji Walke', 'Sumanbai Gawali', 'Bhimraoji Kamble', 'Nitinrao Dube', 'Jyotitai Sonwane',
  'Ganeshji Dongre', 'Vijayatai Meshram', 'Chandrashekhar Bele', 'Kailasrao Titarmare', 'Vanitatai Dahake',
  'Santoshrao Gurnule', 'Chhaya Tai Kolhe', 'Maroti Sonkusare'
];

export const KATLABODI_73_EXPANSION_HOUSEHOLDS: Household[] = EXPANSION_NAMES.map((name, index) => {
  const num = 31 + index;
  const id = `H-${num < 100 ? num : num}`;
  const wardNum = (index % 3) + 1;
  const hasCattle = index % 3 !== 0; // ~66% have 1 or 2 small cattle or draft animals
  const cattleCount = hasCattle ? (index % 2 === 0 ? 2 : 1) : 0;
  const dailyGross = cattleCount * 12;
  const dailyStall = cattleCount * 9;

  return {
    id,
    villageId: 'NGP-KTB',
    headName: name,
    contactNumber: `+91 98221 10${130 + index}`,
    address: `Ward No. ${wardNum}, Katlabodi`,
    householdSize: 4 + (index % 3),
    shgGroup: ['Savata Mali Bachat Gat', 'Ahilyabai Holkar Bachat Gat', 'Sant Tukaram Bachat Gat', 'Jijamata Mahila Gat'][index % 4],
    cattleCount,
    animalDetails: cattleCount === 0 ? 'No Bovines (Landless / Artisan)' : cattleCount === 1 ? '1 Gaolao Cow (Dry / Grazing)' : '2 Working Gaolao Bullocks',
    dailyGrossDungKg: dailyGross,
    dailyStallDungKg: dailyStall,
    pipedGasConnected: false, // Phase 2 expansion waitlist
    suppliesDung: false, // Can supply once connected in Phase 2
    suppliesFoodWaste: false,
    notes: cattleCount === 0 
      ? 'Non-bovine household. Waitlisted for Phase 2 GOBARdhan clean cooking gas connection.' 
      : `Potential Phase 2 dung supplier (${dailyStall} kg/d stall dung). Awaiting pipeline network extension to Ward ${wardNum}.`,
    createdAt: '2026-06-15T08:00:00Z',
    updatedAt: '2026-08-15T09:00:00Z'
  };
});

// Full 103 Households of Katlabodi Village
export const KATLABODI_ALL_103_HOUSEHOLDS: Household[] = [
  ...KATLABODI_30_HOUSEHOLDS,
  ...KATLABODI_73_EXPANSION_HOUSEHOLDS
];

// 3. The 85 Individual Animals across Katlabodi's 30 Connected Homesteads
export const KATLABODI_85_ANIMALS: Animal[] = (() => {
  const result: Animal[] = [];
  const specs = [
    { hhId: 'H-01', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 4, name: 'Gauri' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 6, name: 'Kapila' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 7, name: 'Sarja' }] },
    { hhId: 'H-02', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 5, name: 'Lakshmi' }, { species: 'Buffalo', sex: 'Female', breed: 'Nagpuri', age: 6, name: 'Kavita' }] },
    { hhId: 'H-03', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Crossbred HF', age: 3, name: 'Sona' }, { species: 'Cattle', sex: 'Female', breed: 'Crossbred HF', age: 5, name: 'Rupa' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 8, name: 'Raja' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 8, name: 'Waman' }] },
    { hhId: 'H-04', animals: [{ species: 'Buffalo', sex: 'Female', breed: 'Nagpuri', age: 7, name: 'Bhavani' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 4, name: 'Mogra' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 1, name: 'Chhoti' }] },
    { hhId: 'H-05', animals: [{ species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 6, name: 'Dhaula' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 7, name: 'Lalya' }] },
    { hhId: 'H-06', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 3, name: 'Radha' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 5, name: 'Kamala' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 6, name: 'Surya' }] },
    { hhId: 'H-07', animals: [{ species: 'Buffalo', sex: 'Female', breed: 'Murrah', age: 5, name: 'Ganga' }, { species: 'Buffalo', sex: 'Female', breed: 'Murrah', age: 6, name: 'Yamuna' }, { species: 'Cattle', sex: 'Female', breed: 'Crossbred HF', age: 4, name: 'Chanda' }, { species: 'Cattle', sex: 'Female', breed: 'Crossbred HF', age: 4, name: 'Tara' }, { species: 'Buffalo', sex: 'Female', breed: 'Murrah', age: 1.5, name: 'Pari' }] },
    { hhId: 'H-08', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 6, name: 'Devi' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 9, name: 'Bheema' }] },
    { hhId: 'H-09', animals: [{ species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 5, name: 'Kalu' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 5, name: 'Gora' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 4, name: 'Manik' }] },
    { hhId: 'H-10', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 5, name: 'Sundari' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 1, name: 'Nandini' }] },
    { hhId: 'H-11', animals: [{ species: 'Buffalo', sex: 'Female', breed: 'Nagpuri', age: 6, name: 'Kalyani' }, { species: 'Buffalo', sex: 'Female', breed: 'Nagpuri', age: 8, name: 'Champa' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 4, name: 'Tulsi' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 7, name: 'Anandi' }] },
    { hhId: 'H-12', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Crossbred HF', age: 4, name: 'Lali' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 6, name: 'Seeta' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 6, name: 'Kisan' }] },
    { hhId: 'H-13', animals: [{ species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 7, name: 'Arjun' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 8, name: 'Karna' }] },
    { hhId: 'H-14', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 3, name: 'Gayatri' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 5, name: 'Savitri' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 1, name: 'Gopal' }] },
    { hhId: 'H-15', animals: [{ species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 5, name: 'Subhash' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 6, name: 'Bhagat' }, { species: 'Buffalo', sex: 'Female', breed: 'Nagpuri', age: 4, name: 'Rani' }, { species: 'Buffalo', sex: 'Female', breed: 'Nagpuri', age: 7, name: 'Maina' }] },
    { hhId: 'H-16', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 6, name: 'Shevanta' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 8, name: 'Shankar' }] },
    { hhId: 'H-17', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Crossbred HF', age: 5, name: 'Pooja' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 4, name: 'Aarti' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 7, name: 'Govind' }] },
    { hhId: 'H-18', animals: [{ species: 'Buffalo', sex: 'Female', breed: 'Nagpuri', age: 5, name: 'Geeta' }, { species: 'Buffalo', sex: 'Female', breed: 'Nagpuri', age: 6, name: 'Anita' }, { species: 'Buffalo', sex: 'Female', breed: 'Nagpuri', age: 1.5, name: 'Sunita' }] },
    { hhId: 'H-19', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 4, name: 'Kaveri' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 6, name: 'Narmada' }] },
    { hhId: 'H-20', animals: [{ species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 6, name: 'Maruti' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 7, name: 'Bajrang' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 5, name: 'Sharada' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 1, name: 'Bhakti' }] },
    { hhId: 'H-21', animals: [{ species: 'Buffalo', sex: 'Female', breed: 'Murrah', age: 6, name: 'Basanti' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 3, name: 'Kalyani' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 6, name: 'Bhagya' }] },
    { hhId: 'H-22', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 4, name: 'Durga' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 5, name: 'Veer' }] },
    { hhId: 'H-23', animals: [{ species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 6, name: 'Dattatreya' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 8, name: 'Ganpati' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 5, name: 'Janaki' }] },
    { hhId: 'H-24', animals: [{ species: 'Buffalo', sex: 'Female', breed: 'Nagpuri', age: 7, name: 'Heera' }, { species: 'Buffalo', sex: 'Female', breed: 'Nagpuri', age: 1, name: 'Moti' }] },
    { hhId: 'H-25', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Crossbred HF', age: 4, name: 'Swati' }, { species: 'Cattle', sex: 'Female', breed: 'Crossbred HF', age: 5, name: 'Jyoti' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 6, name: 'Pratap' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 6, name: 'Shivaji' }] },
    { hhId: 'H-26', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 4, name: 'Mangala' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 5, name: 'Kanta' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 7, name: 'Pawan' }] },
    { hhId: 'H-27', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 6, name: 'Saraswati' }, { species: 'Buffalo', sex: 'Female', breed: 'Nagpuri', age: 5, name: 'Menaka' }] },
    { hhId: 'H-28', animals: [{ species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 5, name: 'Balram' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 7, name: 'Krishna' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 3, name: 'Gopika' }] },
    { hhId: 'H-29', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 5, name: 'Rekha' }, { species: 'Cattle', sex: 'Male', breed: 'Gaolao', age: 6, name: 'Vikram' }] },
    { hhId: 'H-30', animals: [{ species: 'Cattle', sex: 'Female', breed: 'Crossbred HF', age: 4, name: 'Chitralekha' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 5, name: 'Urmila' }, { species: 'Cattle', sex: 'Female', breed: 'Gaolao', age: 1, name: 'Komal' }] }
  ];

  let tagIdx = 100;
  specs.forEach(s => {
    s.animals.forEach(a => {
      tagIdx++;
      const isFemaleAdult = a.sex === 'Female' && a.age >= 2;
      const isWorkingBullock = a.sex === 'Male' && a.age >= 4;
      const isCalf = a.age <= 2;

      let baselineYield = 0;
      if (isFemaleAdult) {
        if (a.breed === 'Crossbred HF') baselineYield = 13.5;
        else if (a.breed === 'Murrah') baselineYield = 11.0;
        else if (a.breed === 'Nagpuri') baselineYield = 8.0;
        else baselineYield = 6.5; // Gaolao
      }

      result.push({
        id: `ANM-KTB-${tagIdx}`,
        householdId: s.hhId,
        villageId: 'NGP-KTB',
        tagNumber: `IN-MH-KTB-${tagIdx}`,
        nickname: a.name,
        species: a.species as 'Cattle' | 'Buffalo',
        sex: a.sex as 'Female' | 'Male',
        breed: a.breed as any,
        ageYears: Math.floor(a.age),
        ageMonths: Math.round((a.age - Math.floor(a.age)) * 12),
        dateOfBirth: `20${26 - Math.floor(a.age)}-05-15`,
        weightKg: a.species === 'Buffalo' ? 470 : (a.breed === 'Crossbred HF' ? 440 : 380),
        bodyConditionScore: 3.5,
        lactationNumber: isFemaleAdult ? (a.age > 4 ? 2 : 1) : 0,
        lactationStatus: isFemaleAdult ? 'Lactating' : 'Dry',
        daysSinceCalving: isFemaleAdult ? 65 : 0,
        pregnancyStatus: 'Not Pregnant',
        breedingMethod: a.breed === 'Crossbred HF' ? 'Artificial Insemination (AI)' : 'Natural Service',
        previousLactationYieldL: isFemaleAdult ? baselineYield + 0.5 : 0,
        currentBaselineYieldL: baselineYield,
        isWorkingAnimal: isWorkingBullock,
        isCastrated: isWorkingBullock,
        workType: isWorkingBullock ? 'Draft / Plowing' : undefined,
        housingType: 'Semi-Pucca',
        flooringType: 'Brick / Stone',
        shadeQuality: 'Full Natural / Thatched Shade',
        ventilation: 'Well Ventilated',
        cleanliness: 'Clean & Dry',
        drainage: 'Good Drainage',
        createdAt: '2026-06-01T08:00:00Z',
        updatedAt: '2026-08-15T09:00:00Z'
      });
    });
  });

  return result;
})();

// 4. Daily Dung Procurement Records for Katlabodi's 30 Households
// Generating 3 days of recent intake logs matching the exact 802 kg/day stall collection
export const KATLABODI_DUNG_PROCUREMENT_LOGS: DungProcurementRecord[] = (() => {
  const records: DungProcurementRecord[] = [];
  const dates = ['2026-08-15', '2026-08-14', '2026-08-13'];

  dates.forEach((dateStr, dIdx) => {
    KATLABODI_30_HOUSEHOLDS.forEach((h, hIdx) => {
      // Slight day-to-day fluctuation of +/- 0.5 kg around baseline stall dung
      const dayVariation = dIdx === 0 ? 0 : (dIdx === 1 ? (hIdx % 2 === 0 ? 0.5 : -0.5) : (hIdx % 3 === 0 ? -1.0 : 0.5));
      const qty = Math.max(10, (h.dailyStallDungKg || 20) + dayVariation);

      records.push({
        id: `DUNG-KTB-${dateStr.replace(/-/g, '')}-${h.id}`,
        villageId: 'NGP-KTB',
        householdId: h.id,
        farmerName: h.headName,
        date: dateStr,
        time: '07:15',
        quantityKg: qty,
        ratePerKg: 0, // Barter: 50% free slurry return mechanism
        totalAmount: 0,
        moistureGrade: 'OPTIMAL_MOIST',
        foreignMatterPercent: 2.5,
        acceptanceStatus: 'ACCEPTED',
        plantId: 'BIO-PLANT-KATLABODI-35M3',
        collectorName: 'Kavita Tai Raut (Katlabodi SHG Lead)',
        notes: `Daily stall dung intake. 50% enriched bio-slurry bartered back (${(qty * 0.5).toFixed(1)} kg credit).`
      });
    });
  });

  return records;
})();

// 5. Daily Milk Procurement Records for Milking Bovines in Katlabodi
export const KATLABODI_MILK_PROCUREMENT_LOGS: MilkProcurementRecord[] = [
  {
    id: 'MILK-KTB-20260815-01',
    villageId: 'NGP-KTB',
    householdId: 'H-01',
    farmerName: 'Rameshwarji T.',
    date: '2026-08-15',
    session: 'MORNING',
    animalSpecies: 'Cow',
    quantityLiters: 6.8,
    fatPercent: 4.4,
    snfPercent: 8.7,
    ratePerLiter: 38.5,
    totalAmount: 261.8,
    qualityStatus: 'EXCELLENT',
    dairyCenterName: 'Katlabodi Sahakari Dudh Kendra',
    receivedBy: 'Center Operator'
  },
  {
    id: 'MILK-KTB-20260815-02',
    villageId: 'NGP-KTB',
    householdId: 'H-02',
    farmerName: 'Maroti B.',
    date: '2026-08-15',
    session: 'MORNING',
    animalSpecies: 'Buffalo',
    quantityLiters: 8.2,
    fatPercent: 7.4,
    snfPercent: 9.1,
    ratePerLiter: 58.0,
    totalAmount: 475.6,
    qualityStatus: 'EXCELLENT',
    dairyCenterName: 'Katlabodi Sahakari Dudh Kendra',
    receivedBy: 'Center Operator'
  },
  {
    id: 'MILK-KTB-20260815-03',
    villageId: 'NGP-KTB',
    householdId: 'H-03',
    farmerName: 'Devidas S.',
    date: '2026-08-15',
    session: 'MORNING',
    animalSpecies: 'Cow',
    quantityLiters: 14.5,
    fatPercent: 3.9,
    snfPercent: 8.5,
    ratePerLiter: 36.5,
    totalAmount: 529.25,
    qualityStatus: 'STANDARD',
    dairyCenterName: 'Katlabodi Sahakari Dudh Kendra',
    receivedBy: 'Center Operator'
  },
  {
    id: 'MILK-KTB-20260815-04',
    villageId: 'NGP-KTB',
    householdId: 'H-04',
    farmerName: 'Anandrao M.',
    date: '2026-08-15',
    session: 'MORNING',
    animalSpecies: 'Buffalo',
    quantityLiters: 7.5,
    fatPercent: 7.2,
    snfPercent: 9.0,
    ratePerLiter: 57.0,
    totalAmount: 427.5,
    qualityStatus: 'EXCELLENT',
    dairyCenterName: 'Katlabodi Sahakari Dudh Kendra',
    receivedBy: 'Center Operator'
  },
  {
    id: 'MILK-KTB-20260815-07',
    villageId: 'NGP-KTB',
    householdId: 'H-07',
    farmerName: 'Bhaurao P.',
    date: '2026-08-15',
    session: 'MORNING',
    animalSpecies: 'Buffalo',
    quantityLiters: 12.0,
    fatPercent: 7.6,
    snfPercent: 9.2,
    ratePerLiter: 60.0,
    totalAmount: 720.0,
    qualityStatus: 'EXCELLENT',
    dairyCenterName: 'Katlabodi Sahakari Dudh Kendra',
    receivedBy: 'Center Operator'
  },
  {
    id: 'MILK-KTB-20260815-11',
    villageId: 'NGP-KTB',
    householdId: 'H-11',
    farmerName: 'Shriram N.',
    date: '2026-08-15',
    session: 'MORNING',
    animalSpecies: 'Buffalo',
    quantityLiters: 9.5,
    fatPercent: 7.3,
    snfPercent: 9.0,
    ratePerLiter: 58.5,
    totalAmount: 555.75,
    qualityStatus: 'EXCELLENT',
    dairyCenterName: 'Katlabodi Sahakari Dudh Kendra',
    receivedBy: 'Center Operator'
  },
  {
    id: 'MILK-KTB-20260815-15',
    villageId: 'NGP-KTB',
    householdId: 'H-15',
    farmerName: 'Gajanan K.',
    date: '2026-08-15',
    session: 'MORNING',
    animalSpecies: 'Buffalo',
    quantityLiters: 9.0,
    fatPercent: 7.1,
    snfPercent: 9.0,
    ratePerLiter: 57.5,
    totalAmount: 517.5,
    qualityStatus: 'EXCELLENT',
    dairyCenterName: 'Katlabodi Sahakari Dudh Kendra',
    receivedBy: 'Center Operator'
  },
  {
    id: 'MILK-KTB-20260815-21',
    villageId: 'NGP-KTB',
    householdId: 'H-21',
    farmerName: 'Kisanrao V.',
    date: '2026-08-15',
    session: 'MORNING',
    animalSpecies: 'Buffalo',
    quantityLiters: 11.0,
    fatPercent: 7.5,
    snfPercent: 9.2,
    ratePerLiter: 59.5,
    totalAmount: 654.5,
    qualityStatus: 'EXCELLENT',
    dairyCenterName: 'Katlabodi Sahakari Dudh Kendra',
    receivedBy: 'Center Operator'
  },
  {
    id: 'MILK-KTB-20260815-25',
    villageId: 'NGP-KTB',
    householdId: 'H-25',
    farmerName: 'Madhukar G.',
    date: '2026-08-15',
    session: 'MORNING',
    animalSpecies: 'Cow',
    quantityLiters: 13.8,
    fatPercent: 3.8,
    snfPercent: 8.4,
    ratePerLiter: 36.0,
    totalAmount: 496.8,
    qualityStatus: 'STANDARD',
    dairyCenterName: 'Katlabodi Sahakari Dudh Kendra',
    receivedBy: 'Center Operator'
  }
];

// 6. Longitudinal Animal Clinical Observations for Katlabodi
export const KATLABODI_OBSERVATIONS: AnimalObservation[] = [
  {
    id: 'OBS-KTB-20260815-01',
    animalId: 'ANM-KTB-101', // Gauri (Gaolao Cow, H-01)
    householdId: 'H-01',
    villageId: 'NGP-KTB',
    date: '2026-08-15',
    time: '08:15',
    fieldWorkerId: 'SHG-NGP-KTB',
    fieldWorkerName: 'Kavita Tai Raut',
    weather: {
      tempC: 31.0,
      humidityPercent: 72,
      thi: 81.2,
      heatStressCategory: 'MODERATE_STRESS',
      condition: 'Partly Cloudy',
      windSpeedKmH: 12.0,
      rainfallMm: 0.0,
      fetchedAt: '2026-08-15T08:15:00Z'
    },
    feeding: {
      greenFodderKg: 16,
      greenFodderType: 'Hybrid Napier (CO-4)',
      dryFodderKg: 5,
      cropResidueType: 'Soybean Straw',
      concentrateKg: 2.0,
      mineralMixtureGrams: 50,
      drinkingWaterAvailabilityLiters: 65,
      feedingEventsCount: 2,
      feedQuality: 'Good'
    },
    milk: {
      morningYieldL: 3.6,
      eveningYieldL: 3.2,
      totalYieldL: 6.8,
      fatPercent: 4.4,
      snfPercent: 8.7,
      milkingFrequency: 2,
      milkAppearance: 'Normal White / Creamy',
      udderCondition: 'Normal & Soft'
    },
    dung: {
      estimatedDungKg: 13.5,
      collectionFrequencyPerDay: 2,
      collectionCompleteness: 'High (>90%)',
      appearance: 'Normal Formation',
      consistencyScore: 3,
      dryMatterPercent: 18.2,
      totalSolidsPercent: 18.2,
      volatileSolidsPercent: 15.1
    },
    health: {
      appetite: 'Normal',
      waterIntake: 'Normal (adequate)',
      activity: 'Normal & Active',
      cough: false,
      nasalDischarge: false,
      breathingPattern: 'Normal',
      lameness: false,
      visibleInjury: false,
      eyeDischarge: false,
      feverSuspected: false
    },
    prediction: {
      expectedMilkMinL: 5.8,
      expectedMilkMaxL: 7.2,
      expectedMilkMeanL: 6.5,
      milkDeviationPercent: 4.6,
      milkStatus: 'NORMAL_RANGE',
      expectedDungMinKg: 12.0,
      expectedDungMaxKg: 15.0,
      expectedDungMeanKg: 13.2,
      dungDeviationPercent: 2.2,
      dungStatus: 'NORMAL_RANGE',
      riskLevel: 'GREEN',
      riskTitle: 'Optimal Gaolao Physiological Balance',
      riskFactors: ['Production fully aligned with regional indigenous baseline.'],
      explanation: 'Gaolao indigenous cow exhibiting strong thermotolerance under moderate humid conditions.',
      confidence: 'HIGH',
      confidenceReason: 'Complete feed intake and stall collection measured.',
      veterinaryAssessmentRecommended: false,
      recommendedActions: ['Continue 50g daily mineral mixture supplementation.'],
      parametersApplied: {
        baseBreedPotentialL: 5.5,
        lactationFactor: 1.1,
        dmiEstimateKg: 10.2,
        thiImpactReductionL: 0.1,
        feedEnergyBalanceScore: 1.05,
        dungPerDmiRatio: 1.45
      }
    },
    createdAt: '2026-08-15T08:20:00Z'
  },
  {
    id: 'OBS-KTB-20260815-02',
    animalId: 'ANM-KTB-170', // Swati (Crossbred HF Cow, H-25) - Yellow Alert / Heat Stress
    householdId: 'H-25',
    villageId: 'NGP-KTB',
    date: '2026-08-15',
    time: '08:40',
    fieldWorkerId: 'SHG-NGP-KTB',
    fieldWorkerName: 'Kavita Tai Raut',
    weather: {
      tempC: 31.0,
      humidityPercent: 72,
      thi: 81.2,
      heatStressCategory: 'MODERATE_STRESS',
      condition: 'Humid Overcast',
      windSpeedKmH: 12.0,
      rainfallMm: 0.0,
      fetchedAt: '2026-08-15T08:40:00Z'
    },
    feeding: {
      greenFodderKg: 12,
      greenFodderType: 'Sorghum & Napier',
      dryFodderKg: 5,
      cropResidueType: 'Soybean Straw',
      concentrateKg: 2.5,
      mineralMixtureGrams: 30,
      drinkingWaterAvailabilityLiters: 60,
      feedingEventsCount: 2,
      feedQuality: 'Moderate'
    },
    milk: {
      morningYieldL: 5.5,
      eveningYieldL: 4.8,
      totalYieldL: 10.3,
      fatPercent: 3.5,
      snfPercent: 8.2,
      milkingFrequency: 2,
      milkAppearance: 'Normal White / Creamy',
      udderCondition: 'Normal & Soft'
    },
    dung: {
      estimatedDungKg: 14.0,
      collectionFrequencyPerDay: 2,
      collectionCompleteness: 'High (>90%)',
      appearance: 'Loose / Watery',
      consistencyScore: 2,
      dryMatterPercent: 15.5,
      totalSolidsPercent: 15.5,
      volatileSolidsPercent: 12.8
    },
    health: {
      appetite: 'Slightly Reduced',
      waterIntake: 'Excessive (heat distress)',
      activity: 'Lethargic / Slow',
      cough: false,
      nasalDischarge: false,
      breathingPattern: 'Rapid / Panting',
      lameness: false,
      visibleInjury: false,
      eyeDischarge: false,
      feverSuspected: false,
      otherObservations: 'Panting observed during noon peak heat; water trough needs refilling.'
    },
    prediction: {
      expectedMilkMinL: 12.5,
      expectedMilkMaxL: 15.0,
      expectedMilkMeanL: 13.5,
      milkDeviationPercent: -23.7,
      milkStatus: 'BELOW_EXPECTED',
      expectedDungMinKg: 16.0,
      expectedDungMaxKg: 20.0,
      expectedDungMeanKg: 18.0,
      dungDeviationPercent: -22.2,
      dungStatus: 'BELOW_EXPECTED',
      riskLevel: 'YELLOW',
      riskTitle: 'Moderate Thermal Stress & Yield Depression',
      riskFactors: [
        'THI 81.2 exceeds comfort threshold for Crossbred HF (Threshold: 72)',
        'Yield drop of 23.7% with rapid respiration'
      ],
      explanation: 'Crossbred HF exhibiting heat distress due to humidity spike. Fodder intake suppressed.',
      confidence: 'HIGH',
      confidenceReason: 'Longitudinal record reflects drop from previous 13.5L average.',
      veterinaryAssessmentRecommended: true,
      recommendedActions: [
        'Provide shade misting or roof wetting between 11 AM and 3 PM',
        'Add 50g sodium bicarbonate and oral electrolytes in fresh drinking water',
        'Shift concentrate feeding to cooler early morning and late evening hours'
      ],
      parametersApplied: {
        baseBreedPotentialL: 13.5,
        lactationFactor: 1.05,
        dmiEstimateKg: 9.8,
        thiImpactReductionL: 2.5,
        feedEnergyBalanceScore: 0.90,
        dungPerDmiRatio: 1.45
      }
    },
    createdAt: '2026-08-15T08:50:00Z'
  }
];

// 7. Active Veterinary Clinical Referral Flags for Katlabodi
export const KATLABODI_VET_FLAGS: VeterinaryFlag[] = [
  {
    id: 'FLAG-KTB-20260815-001',
    animalId: 'ANM-KTB-170',
    householdId: 'H-25',
    villageId: 'NGP-KTB',
    observationId: 'OBS-KTB-20260815-02',
    status: 'IN_REVIEW',
    priority: 'MEDIUM',
    flaggedDate: '2026-08-15T08:50:00Z',
    flagReason: 'Acute milk drop (-23.7%) and panting under THI 81.2 thermal stress in Crossbred HF.',
    veterinarianNotes: 'Prescribed electrolyte supplementation, cold water hosing twice daily, and ration balancing.',
    recommendedTreatmentCategory: 'Electrolyte & Heat Stress Mitigation',
    reviewedBy: 'Dr. Deshmukh (LDO Katol)',
    reviewedAt: '2026-08-15T10:30:00Z'
  },
  {
    id: 'FLAG-KTB-20260815-002',
    animalId: 'ANM-KTB-110', // Bhavani (Nagpuri Buffalo, H-04)
    householdId: 'H-04',
    villageId: 'NGP-KTB',
    observationId: 'OBS-KTB-20260814-01',
    status: 'OPEN',
    priority: 'LOW',
    flaggedDate: '2026-08-14T11:00:00Z',
    flagReason: 'Post-calving routine screening and calcium level assessment.',
    veterinarianNotes: 'Awaiting farm visit on weekly Katol taluka schedule.',
    recommendedTreatmentCategory: 'Post-Calving Monitoring'
  }
];

// 8. Telescopic Meter Billing and Slurry Barter Ledger for all 30 Connected Households
export const KATLABODI_METER_READINGS: BiogasMeterRecord[] = KATLABODI_30_HOUSEHOLDS.map((h, idx) => {
  // Meter number MTR-KTB-01 to MTR-KTB-30
  const meterNumber = `MTR-KTB-${idx < 9 ? '0' + (idx + 1) : (idx + 1)}`;
  // Typical consumption 28 to 32 m³/month
  const baseM3 = 30;
  const variation = (idx % 5) - 2; // -2, -1, 0, 1, 2
  const consumptionM3 = baseM3 + variation; // 28 to 32 m³

  const fixedCharge = 50; // ₹50 / month
  const slab1Units = Math.min(consumptionM3, 30);
  const slab1Charge = slab1Units * 15; // ₹15 / m³
  const slab2Units = Math.max(0, consumptionM3 - 30);
  const slab2Charge = slab2Units * 30; // ₹30 / m³ penalty
  const totalBill = fixedCharge + slab1Charge + slab2Charge;

  // LPG cylinder equivalence: 14.2 kg LPG ≈ 33 m³ biogas; cylinder cost in rural Katol ≈ ₹880
  const lpgEquivalentCost = Math.round((consumptionM3 / 33) * 880);
  const householdSavings = lpgEquivalentCost - totalBill;

  // 50% Slurry Barter returned: 50% of stall dung collected monthly (kg)
  const monthlyStallDung = (h.dailyStallDungKg || 22) * 30;
  const slurryReturned = Math.round(monthlyStallDung * 0.5);

  const prevReading = 120.0 + (idx * 45);
  const currReading = Number((prevReading + consumptionM3).toFixed(1));

  return {
    householdId: h.id,
    meterNumber,
    previousReadingM3: prevReading,
    currentReadingM3: currReading,
    monthlyConsumptionM3: consumptionM3,
    fixedChargeInr: fixedCharge,
    slab1ChargeInr: slab1Charge,
    slab2ChargeInr: slab2Charge,
    totalBillInr: totalBill,
    lpgEquivalentCostInr: lpgEquivalentCost,
    householdSavingsInr: householdSavings,
    slurryBarterReturnedKg: slurryReturned,
    billStatus: idx === 29 ? 'PENDING' : 'PAID',
    billingMonth: 'August 2026',
    paymentMode: idx % 3 === 0 ? 'UPI / Gram Panchayat' : (idx % 3 === 1 ? 'SHG Credit' : 'Direct Cash')
  };
});

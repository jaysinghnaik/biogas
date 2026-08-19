import { Household, Animal, Village } from '../types';

const FIRST_NAMES_MALE = [
  'Rameshwar', 'Sunil', 'Kishor', 'Babarao', 'Dnyaneshwar', 'Eknath', 'Gajanan', 'Anandrao',
  'Prabhakar', 'Sanjay', 'Vilas', 'Santosh', 'Chandrashekhar', 'Devidas', 'Pandurang', 'Maroti',
  'Shrikant', 'Bhaurao', 'Sudhakar', 'Nitin', 'Ravindra', 'Ashok', 'Tulsidas', 'Shankar',
  'Namdev', 'Vishnu', 'Rajesh', 'Pramod', 'Vijay', 'Manoj', 'Dilip', 'Purushottam'
];

const FIRST_NAMES_FEMALE = [
  'Savita', 'Sunita', 'Vandana', 'Pratibha', 'Manisha', 'Surekha', 'Shantabai', 'Mandatai',
  'Chhayatai', 'Kamalbai', 'Lilabai', 'Ujjwala', 'Sangita', 'Kavitatai', 'Anita', 'Pushpa',
  'Rekha', 'Archana', 'Jyoti', 'Sharda', 'Vimaltai', 'Godavaribai', 'Ranjana', 'Anuradha'
];

const LAST_NAMES = [
  'Patil', 'Raut', 'Choudhary', 'Kale', 'Deshmukh', 'Wankhede', 'Meshram', 'Gondane',
  'Thakre', 'Gawande', 'Bhelave', 'Dhole', 'Kohale', 'Bawankule', 'Kadu', 'Bhoyar',
  'Tembhare', 'Zade', 'Ghubde', 'Dudhkawade', 'Kapse', 'Charde', 'Pethe', 'Panchbhai',
  'Nagpure', 'Madavi', 'Uike', 'Kumbhare', 'Pimpalghare', 'Sawarkar', 'Kothe', 'Gajbhiye'
];

const SHG_GROUPS = [
  'Pragati Mahila Bachat Gat',
  'Kranti Mahila Bachat Gat',
  'Ekta Mahila Bachat Gat',
  'Savitribai Phule Bachat Gat',
  'Jijau Mahila Bachat Gat',
  'Navchetana Bachat Gat',
  'Dhanlaxmi Mahila Gat',
  'Samruddhi Bachat Gat',
  'Yashaswi Mahila Gat',
  'Bhagyashree Bachat Gat'
];

const STREET_LOCATIONS = [
  'Near Gram Panchayat', 'Shivar Road', 'Mandir Galli', 'Main Bazar Chawk',
  'School Road', 'Khadak Galli', 'Dongargaon Marg', 'Lake View Shivar',
  'Panchayat Bhavan Road', 'Zilla Parishad School Shivar', 'Post Office Ward',
  'Gowshala Shivar', 'Farm Canal Road', 'Datta Mandir Ward', 'Hanuman Galli'
];

const COW_NICKNAMES = ['Gauri', 'Kapila', 'Lakshmi', 'Nandi', 'Radha', 'Kamdhenu', 'Moti', 'Champa', 'Ganga', 'Yamuna', 'Tulsi', 'Raja', 'Shera', 'Balu'];
const BUFFALO_NICKNAMES = ['Kali', 'Kasturi', 'Champa', 'Bhuri', 'Heera', 'Sundari', 'Bhavani', 'Manik'];

export function generate100SampleHouseholds(villages: Village[]): { households: Household[]; animals: Animal[] } {
  const households: Household[] = [];
  const animals: Animal[] = [];

  const villageIds = villages.length > 0 
    ? villages.map(v => v.id) 
    : ['NGP-V01', 'NGP-V02', 'NGP-V03', 'NGP-V04'];

  for (let i = 1; i <= 100; i++) {
    const isFemaleHead = Math.random() < 0.35;
    const firstName = isFemaleHead 
      ? FIRST_NAMES_FEMALE[Math.floor(Math.random() * FIRST_NAMES_FEMALE.length)]
      : FIRST_NAMES_MALE[Math.floor(Math.random() * FIRST_NAMES_MALE.length)];
    const middleName = isFemaleHead ? 'Tai' : FIRST_NAMES_MALE[Math.floor(Math.random() * FIRST_NAMES_MALE.length)] + 'rao';
    const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
    const headName = `${firstName} ${middleName} ${lastName}`;

    const villageId = villageIds[i % villageIds.length];
    const villageObj = villages.find(v => v.id === villageId) || villages[0];
    const hhNumber = String(i).padStart(5, '0');
    const hhId = `HH-${hhNumber}`;
    const contactNumber = `+91 ${Math.floor(9000000000 + Math.random() * 999999999).toString().replace(/(\d{5})(\d{5})/, '$1 $2')}`;
    const aadhaarLast4 = Math.floor(1000 + Math.random() * 9000).toString();
    const street = STREET_LOCATIONS[Math.floor(Math.random() * STREET_LOCATIONS.length)];
    const address = `${street}, Ward No. ${(i % 5) + 1}, ${villageObj?.name || 'Vidarbha'}`;
    const shgGroup = SHG_GROUPS[Math.floor(Math.random() * SHG_GROUPS.length)];
    const householdSize = Math.floor(3 + Math.random() * 5); // 3 to 7

    // Animal count: 1 to 4 animals per household
    const animalCount = i <= 20 ? 1 : (i <= 65 ? 2 : (i <= 88 ? 3 : 4));

    const hhCreatedAt = new Date(Date.now() - Math.floor(Math.random() * 90) * 86400000).toISOString();

    const household: Household = {
      id: hhId,
      villageId,
      headName,
      headAadhaarLast4: aadhaarLast4,
      aadhaarLast4: aadhaarLast4,
      contactNumber,
      address,
      householdSize,
      shgGroup,
      notes: `Registered with ${animalCount} livestock animals in ${villageObj?.name || 'Vidarbha'} village registry.`,
      createdAt: hhCreatedAt,
      updatedAt: new Date().toISOString()
    };

    households.push(household);

    // Generate animals for this household
    for (let a = 1; a <= animalCount; a++) {
      const isBuffalo = Math.random() < 0.42;
      const isMale = !isBuffalo && Math.random() < 0.22; // 22% of cattle are working draft bullocks
      const species = isBuffalo ? 'Buffalo' : 'Cattle';
      const sex = isMale ? 'Male' : 'Female';

      let breed = 'Gaolao';
      if (isBuffalo) {
        const bufBreeds = ['Nagpuri', 'Murrah', 'Pandharpuri', 'Local / Non-descript'];
        breed = bufBreeds[Math.floor(Math.random() * bufBreeds.length)];
      } else {
        const cowBreeds = ['Gaolao', 'Gir', 'Sahiwal', 'Crossbred HF', 'Crossbred Jersey', 'Khillari', 'Local / Non-descript'];
        breed = cowBreeds[Math.floor(Math.random() * cowBreeds.length)];
      }

      const ageYears = Math.floor(2 + Math.random() * 7); // 2 to 8 years
      const ageMonths = Math.floor(Math.random() * 12);
      const tagPrefix = isBuffalo ? 'BUF' : 'COW';
      const animalId = `${tagPrefix}-${hhId.replace('HH-', 'HH')}-${String(a).padStart(2, '0')}`;
      const tagNumber = `MH-31-${Math.floor(100000 + Math.random() * 900000)}`;

      const nickname = isBuffalo 
        ? BUFFALO_NICKNAMES[Math.floor(Math.random() * BUFFALO_NICKNAMES.length)]
        : (isMale ? ['Balu', 'Sarja', 'Raja', 'Dhavla', 'Heera'][Math.floor(Math.random() * 5)] : COW_NICKNAMES[Math.floor(Math.random() * COW_NICKNAMES.length)]);

      const animal: Animal = {
        id: animalId,
        householdId: hhId,
        villageId,
        tagNumber,
        nickname,
        species,
        sex,
        breed,
        ageYears,
        ageMonths,
        weightKg: isBuffalo ? Math.floor(400 + Math.random() * 120) : (isMale ? Math.floor(380 + Math.random() * 100) : Math.floor(320 + Math.random() * 90)),
        bodyConditionScore: +(3.0 + (Math.random() * 1.5 - 0.5)).toFixed(1),
        housingType: Math.random() < 0.4 ? 'Kaccha' : (Math.random() < 0.7 ? 'Semi-Pucca' : 'Pucca'),
        flooringType: Math.random() < 0.5 ? 'Compacted Earth / Mud' : (Math.random() < 0.8 ? 'Brick / Stone' : 'Concrete'),
        shadeQuality: Math.random() < 0.6 ? 'Full Natural / Thatched Shade' : 'Asbestos / Tin Roof',
        ventilation: Math.random() < 0.7 ? 'Well Ventilated' : 'Moderate',
        cleanliness: Math.random() < 0.6 ? 'Clean & Dry' : 'Moderate',
        drainage: Math.random() < 0.6 ? 'Good Drainage' : 'Slow Drainage',
        createdAt: hhCreatedAt,
        updatedAt: new Date().toISOString()
      };

      if (isMale) {
        animal.isWorkingAnimal = true;
        animal.workType = 'Draft / Plowing';
        animal.isCastrated = true;
      } else {
        const lactStatuses: ('Lactating' | 'Dry' | 'Pregnant & Lactating' | 'Heifer')[] = ['Lactating', 'Lactating', 'Pregnant & Lactating', 'Dry', 'Heifer'];
        animal.lactationStatus = lactStatuses[Math.floor(Math.random() * lactStatuses.length)];
        animal.lactationNumber = Math.floor(1 + Math.random() * 4);
        animal.daysSinceCalving = animal.lactationStatus === 'Heifer' ? 0 : Math.floor(20 + Math.random() * 180);
        animal.pregnancyStatus = (animal.lactationStatus === 'Pregnant & Lactating') ? 'Confirmed Pregnant' : 'Not Pregnant';
        animal.breedingMethod = Math.random() < 0.65 ? 'Artificial Insemination (AI)' : 'Natural Service';
        animal.currentBaselineYieldL = isBuffalo 
          ? +(6.5 + Math.random() * 4.5).toFixed(1)
          : (breed.includes('Crossbred') ? +(9.0 + Math.random() * 5.0).toFixed(1) : +(5.0 + Math.random() * 3.5).toFixed(1));
      }

      animals.push(animal);
    }
  }

  return { households, animals };
}

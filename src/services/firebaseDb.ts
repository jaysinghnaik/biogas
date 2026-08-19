import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  onSnapshot, 
  writeBatch,
  query,
  orderBy,
  Unsubscribe
} from 'firebase/firestore';
import { db, ensureFirebaseAuth } from '../lib/firebase';
import { Household, Animal, Village } from '../types';
import { generate100SampleHouseholds } from './sampleDataGenerator';

const HOUSEHOLDS_COL = 'households';
const ANIMALS_COL = 'animals';
const VILLAGES_COL = 'villages';

/**
 * Ensures anonymous auth and connection to Firestore
 */
export async function initializeFirestore(): Promise<boolean> {
  try {
    await ensureFirebaseAuth();
    return true;
  } catch (error) {
    console.error('Failed to initialize Firestore connection:', error);
    return false;
  }
}

/**
 * Seeds 100 Sample Households and their animals to Firestore in chunked batches
 */
export async function seed100HouseholdsToFirestore(
  villages: Village[],
  onProgress?: (progressText: string, percentage: number) => void
): Promise<{ success: boolean; householdCount: number; animalCount: number }> {
  try {
    await ensureFirebaseAuth();
    if (onProgress) onProgress('Generating 100 Vidarbha farmer households...', 10);

    const { households, animals } = generate100SampleHouseholds(villages);
    if (onProgress) onProgress(`Generated 100 households & ${animals.length} animals. Writing to Firestore...`, 25);

    // Save villages first
    const villageBatch = writeBatch(db);
    villages.forEach(v => {
      const vRef = doc(db, VILLAGES_COL, v.id);
      villageBatch.set(vRef, v, { merge: true });
    });
    await villageBatch.commit();
    if (onProgress) onProgress('Synchronized village metadata...', 35);

    // Write households in batches (Firestore allows max 500 ops per batch)
    const HH_BATCH_SIZE = 100;
    for (let i = 0; i < households.length; i += HH_BATCH_SIZE) {
      const batch = writeBatch(db);
      const chunk = households.slice(i, i + HH_BATCH_SIZE);
      chunk.forEach(hh => {
        const hhRef = doc(db, HOUSEHOLDS_COL, hh.id);
        batch.set(hhRef, hh, { merge: true });
      });
      await batch.commit();
      const pct = Math.round(35 + (i / households.length) * 30);
      if (onProgress) onProgress(`Saved ${Math.min(i + HH_BATCH_SIZE, households.length)}/100 households...`, pct);
    }

    // Write animals in batches
    const ANIMAL_BATCH_SIZE = 100;
    for (let i = 0; i < animals.length; i += ANIMAL_BATCH_SIZE) {
      const batch = writeBatch(db);
      const chunk = animals.slice(i, i + ANIMAL_BATCH_SIZE);
      chunk.forEach(animal => {
        const animalRef = doc(db, ANIMALS_COL, animal.id);
        batch.set(animalRef, animal, { merge: true });
      });
      await batch.commit();
      const pct = Math.round(65 + (i / animals.length) * 35);
      if (onProgress) onProgress(`Saved ${Math.min(i + ANIMAL_BATCH_SIZE, animals.length)}/${animals.length} animals...`, pct);
    }

    if (onProgress) onProgress('100 households and cattle successfully stored in Firebase Firestore!', 100);

    return {
      success: true,
      householdCount: households.length,
      animalCount: animals.length
    };
  } catch (error) {
    console.error('Error seeding 100 households to Firestore:', error);
    throw error;
  }
}

/**
 * Fetch all households from Firestore
 */
export async function fetchHouseholdsFromFirestore(): Promise<Household[]> {
  try {
    await ensureFirebaseAuth();
    const q = query(collection(db, HOUSEHOLDS_COL), orderBy('id', 'asc'));
    const snapshot = await getDocs(q);
    const results: Household[] = [];
    snapshot.forEach(docSnap => {
      results.push(docSnap.data() as Household);
    });
    return results;
  } catch (error) {
    console.warn('Firestore fetch households error, falling back to local:', error);
    return [];
  }
}

/**
 * Fetch all animals from Firestore
 */
export async function fetchAnimalsFromFirestore(): Promise<Animal[]> {
  try {
    await ensureFirebaseAuth();
    const q = query(collection(db, ANIMALS_COL), orderBy('id', 'asc'));
    const snapshot = await getDocs(q);
    const results: Animal[] = [];
    snapshot.forEach(docSnap => {
      results.push(docSnap.data() as Animal);
    });
    return results;
  } catch (error) {
    console.warn('Firestore fetch animals error, falling back to local:', error);
    return [];
  }
}

/**
 * Save single household & its cattle to Firestore
 */
export async function saveHouseholdToFirestore(
  household: Household, 
  animals: Animal[] = []
): Promise<void> {
  try {
    await ensureFirebaseAuth();
    const batch = writeBatch(db);
    
    const hhRef = doc(db, HOUSEHOLDS_COL, household.id);
    batch.set(hhRef, household, { merge: true });

    animals.forEach(animal => {
      const aRef = doc(db, ANIMALS_COL, animal.id);
      batch.set(aRef, animal, { merge: true });
    });

    await batch.commit();
  } catch (error) {
    console.error('Failed to save household to Firestore:', error);
  }
}

/**
 * Real-time listener for Households collection
 */
export function subscribeHouseholds(
  onUpdate: (households: Household[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  try {
    const q = query(collection(db, HOUSEHOLDS_COL), orderBy('id', 'asc'));
    return onSnapshot(q, (snapshot) => {
      const list: Household[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data() as Household);
      });
      onUpdate(list);
    }, (err) => {
      console.warn('Firestore households snapshot listener warning:', err);
      if (onError) onError(err);
    });
  } catch (e) {
    console.warn('Could not establish Firestore household subscription:', e);
    return () => {};
  }
}

/**
 * Real-time listener for Animals collection
 */
export function subscribeAnimals(
  onUpdate: (animals: Animal[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  try {
    const q = query(collection(db, ANIMALS_COL), orderBy('id', 'asc'));
    return onSnapshot(q, (snapshot) => {
      const list: Animal[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data() as Animal);
      });
      onUpdate(list);
    }, (err) => {
      console.warn('Firestore animals snapshot listener warning:', err);
      if (onError) onError(err);
    });
  } catch (e) {
    console.warn('Could not establish Firestore animals subscription:', e);
    return () => {};
  }
}

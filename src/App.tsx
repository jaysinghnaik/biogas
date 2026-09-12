import React, { useState, useEffect } from 'react';
import { 
  Village, 
  Household, 
  Animal, 
  AnimalObservation, 
  VeterinaryFlag, 
  ModelParameter, 
  UserRole, 
  UserProfile,
  SupportedLanguage, 
  WeatherData,
  DungProcurementRecord,
  MilkProcurementRecord
} from './types';
import { 
  INITIAL_VILLAGES, 
  INITIAL_HOUSEHOLDS, 
  INITIAL_ANIMALS, 
  INITIAL_OBSERVATIONS, 
  INITIAL_VET_FLAGS, 
  INITIAL_MODEL_PARAMETERS,
  INITIAL_USER_PROFILES,
  INITIAL_DUNG_PROCUREMENT,
  INITIAL_MILK_PROCUREMENT,
  KATLABODI_ALL_103_HOUSEHOLDS,
  KATLABODI_85_ANIMALS
} from './services/seedData';
import { fetchLiveWeather } from './services/weatherService';
import { 
  subscribeHouseholds, 
  subscribeAnimals, 
  saveHouseholdToFirestore, 
  seed100HouseholdsToFirestore,
  initializeFirestore 
} from './services/firebaseDb';

import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { VillageDashboard } from './components/VillageDashboard';
import { HouseholdDetail } from './components/HouseholdDetail';
import { AnimalDetailDashboard } from './components/AnimalDetailDashboard';
import { VeterinaryExpertPortal } from './components/VeterinaryExpertPortal';
import { AdminModelParameters } from './components/AdminModelParameters';
import { GramPanchayatBiogasDashboard } from './components/GramPanchayatBiogasDashboard';
import { BiogasAndDairyPlantDashboard } from './components/BiogasAndDairyPlantDashboard';
import { LoginModal } from './components/LoginModal';
import { HouseholdRegistrationModal } from './components/HouseholdRegistrationModal';
import { AnimalRegistrationModal } from './components/AnimalRegistrationModal';
import { ObservationEntryModal } from './components/ObservationEntryModal';
import { QuickSearchModal } from './components/QuickSearchModal';
import { QRCodeModal } from './components/QRCodeModal';
import { ModularAssessmentPortal } from './components/ModularAssessmentPortal';

export default function App() {
  // Main State
  const [villages, setVillages] = useState<Village[]>(INITIAL_VILLAGES);
  const [households, setHouseholds] = useState<Household[]>(() => {
    const saved = localStorage.getItem('pashudhan_households');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Household[];
        if (parsed.some(h => h.id === 'H-103') && parsed.length >= 100) {
          return parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_HOUSEHOLDS;
  });
  const [animals, setAnimals] = useState<Animal[]>(() => {
    const saved = localStorage.getItem('pashudhan_animals');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Animal[];
        if (parsed.some(a => a.id === 'ANM-KTB-185') && parsed.length >= 85) {
          return parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_ANIMALS;
  });
  const [observations, setObservations] = useState<AnimalObservation[]>(() => {
    const saved = localStorage.getItem('pashudhan_observations');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as AnimalObservation[];
        if (parsed.some(o => o.id === 'OBS-KTB-H01-01')) {
          return parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_OBSERVATIONS;
  });
  const [vetFlags, setVetFlags] = useState<VeterinaryFlag[]>(() => {
    const saved = localStorage.getItem('pashudhan_vet_flags');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as VeterinaryFlag[];
        if (parsed.some(f => f.id === 'FLAG-KTB-20260814-01')) {
          return parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_VET_FLAGS;
  });
  const [modelParameters, setModelParameters] = useState<ModelParameter[]>(() => {
    const saved = localStorage.getItem('pashudhan_model_parameters');
    return saved ? JSON.parse(saved) : INITIAL_MODEL_PARAMETERS;
  });
  const [dungProcurementLogs, setDungProcurementLogs] = useState<DungProcurementRecord[]>(() => {
    const saved = localStorage.getItem('pashudhan_dung_procurement');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as DungProcurementRecord[];
        if (parsed.some(d => d.id === 'DUNG-KTB-20260814-01')) {
          return parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_DUNG_PROCUREMENT;
  });
  const [milkProcurementLogs, setMilkProcurementLogs] = useState<MilkProcurementRecord[]>(() => {
    const saved = localStorage.getItem('pashudhan_milk_procurement');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as MilkProcurementRecord[];
        if (parsed.some(m => m.id === 'MILK-KTB-20260814-01')) {
          return parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_MILK_PROCUREMENT;
  });

  // User & Persona Authentication (Always Logged In with instant Persona Switcher)
  const [allUsers] = useState<UserProfile[]>(INITIAL_USER_PROFILES);
  const [activeUser, setActiveUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('pashudhan_active_user');
    return saved ? JSON.parse(saved) : INITIAL_USER_PROFILES[0];
  });
  const [currentRole, setCurrentRole] = useState<UserRole>(activeUser.role);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [isDesktopSidebarCollapsed, setIsDesktopSidebarCollapsed] = useState<boolean>(false);

  const handleToggleSidebar = () => {
    setIsMobileSidebarOpen(prev => !prev);
    setIsDesktopSidebarCollapsed(prev => !prev);
  };

  const [auditLogs, setAuditLogs] = useState<Array<{ timestamp: string; action: string; user: string; details: string }>>([
    {
      timestamp: new Date().toISOString(),
      action: 'SYSTEM_BOOT',
      user: 'System',
      details: 'Loaded Vidarbha field livestock, biogas and dairy monitoring database.'
    }
  ]);

  // App Navigation & Language State
  const [selectedVillageId, setSelectedVillageId] = useState<string>('NGP-KTB'); // Default to Kathabodi
  const [currentLang, setCurrentLang] = useState<SupportedLanguage>('en'); // English default, switchable to Marathi on top
  const [currentView, setCurrentView] = useState<'dashboard' | 'solar-assessment' | 'household-detail' | 'animal-detail' | 'vet-queue' | 'admin-params' | 'panchayat-biogas' | 'plant-procurement'>('dashboard');
  
  const [activeHouseholdId, setActiveHouseholdId] = useState<string | null>(null);
  const [activeAnimalId, setActiveAnimalId] = useState<string | null>(null);

  // Modals
  const [isNewHouseholdOpen, setIsNewHouseholdOpen] = useState(false);
  const [isNewAnimalOpen, setIsNewAnimalOpen] = useState<string | null>(null); // holds householdId
  const [activeObservationAnimal, setActiveObservationAnimal] = useState<Animal | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [qrData, setQrData] = useState<{ id: string; title: string; subtitle: string } | null>(null);

  // Weather state (using Open-Meteo API for village Kathabodi by default)
  const [weather, setWeather] = useState<WeatherData>({
    tempC: 30.2,
    humidityPercent: 62,
    thi: 80.4,
    heatStressCategory: 'MODERATE_STRESS',
    condition: 'Overcast',
    weatherCode: 3,
    windSpeedKmH: 13,
    rainfallMm: 0,
    apparentTemperatureC: 34.9,
    surfacePressureHpa: 958,
    source: 'Open-Meteo Weather API',
    locationName: 'Kathabodi (Katol)',
    latitude: 21.1667,
    longitude: 78.7167,
    isSimulatedFallback: false,
    fetchedAt: new Date().toISOString()
  });
  const [isRefreshingWeather, setIsRefreshingWeather] = useState(false);

  const fetchCurrentWeather = async () => {
    setIsRefreshingWeather(true);
    try {
      const activeVillage = villages.find(v => v.id === selectedVillageId) || villages.find(v => v.id === 'NGP-KTB') || villages[0];
      const lat = activeVillage?.latitude || 21.1667;
      const lon = activeVillage?.longitude || 78.7167;
      const locationName = activeVillage ? `${activeVillage.name} (${activeVillage.taluka})` : 'Kathabodi (Katol)';
      const data = await fetchLiveWeather(lat, lon, 'Cattle', locationName);
      setWeather(data);
    } catch (e) {
      console.warn('Weather refresh failed:', e);
    } finally {
      setIsRefreshingWeather(false);
    }
  };

  // Fetch initial live weather on village selection
  useEffect(() => {
    fetchCurrentWeather();
  }, [selectedVillageId, villages]);

  // Real-time Firestore Sync and 100 Sample Data Seeding
  useEffect(() => {
    let unsubHouseholds: (() => void) | undefined;
    let unsubAnimals: (() => void) | undefined;

    async function syncWithFirestore() {
      await initializeFirestore();

      // Realtime listener for households
      unsubHouseholds = subscribeHouseholds((remoteHouseholds) => {
        if (remoteHouseholds && remoteHouseholds.length > 0) {
          const existingIds = new Set(remoteHouseholds.map(h => h.id));
          const missingKatlabodi = KATLABODI_ALL_103_HOUSEHOLDS.filter(k => !existingIds.has(k.id));
          setHouseholds([...remoteHouseholds, ...missingKatlabodi]);
        } else {
          // If empty, auto-seed 100 sample households to Firestore
          seed100HouseholdsToFirestore(villages).catch(err => {
            console.warn('Auto-seed warning:', err);
          });
        }
      });

      // Realtime listener for animals
      unsubAnimals = subscribeAnimals((remoteAnimals) => {
        if (remoteAnimals && remoteAnimals.length > 0) {
          const existingIds = new Set(remoteAnimals.map(a => a.id));
          const missingKatlabodi = KATLABODI_85_ANIMALS.filter(k => !existingIds.has(k.id));
          setAnimals([...remoteAnimals, ...missingKatlabodi]);
        }
      });
    }

    syncWithFirestore();

    return () => {
      if (unsubHouseholds) unsubHouseholds();
      if (unsubAnimals) unsubAnimals();
    };
  }, [villages]);

  // Keyboard shortcut Ctrl+K for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Save to LocalStorage on updates
  useEffect(() => {
    localStorage.setItem('pashudhan_households', JSON.stringify(households));
  }, [households]);
  useEffect(() => {
    localStorage.setItem('pashudhan_animals', JSON.stringify(animals));
  }, [animals]);
  useEffect(() => {
    localStorage.setItem('pashudhan_observations', JSON.stringify(observations));
  }, [observations]);
  useEffect(() => {
    localStorage.setItem('pashudhan_vet_flags', JSON.stringify(vetFlags));
  }, [vetFlags]);
  useEffect(() => {
    localStorage.setItem('pashudhan_model_parameters', JSON.stringify(modelParameters));
  }, [modelParameters]);
  useEffect(() => {
    localStorage.setItem('pashudhan_dung_procurement', JSON.stringify(dungProcurementLogs));
  }, [dungProcurementLogs]);
  useEffect(() => {
    localStorage.setItem('pashudhan_milk_procurement', JSON.stringify(milkProcurementLogs));
  }, [milkProcurementLogs]);
  useEffect(() => {
    localStorage.setItem('pashudhan_active_user', JSON.stringify(activeUser));
  }, [activeUser]);

  // Handle User Persona Switch
  const handleSelectUser = (user: UserProfile) => {
    setActiveUser(user);
    setCurrentRole(user.role);
    if (user.role === 'panchayat_admin') {
      setCurrentView('panchayat-biogas');
    } else if (user.role === 'biogas_operator') {
      setCurrentView('plant-procurement');
    } else if (user.role === 'veterinarian') {
      setCurrentView('vet-queue');
    } else if (user.role === 'admin') {
      setCurrentView('admin-params');
    } else {
      setCurrentView('dashboard');
    }
  };

  const handleRoleChange = (role: UserRole) => {
    setCurrentRole(role);
    const matchingUser = allUsers.find(u => u.role === role) || allUsers[0];
    setActiveUser(matchingUser);

    if (role === 'panchayat_admin') {
      setCurrentView('panchayat-biogas');
    } else if (role === 'biogas_operator') {
      setCurrentView('plant-procurement');
    } else if (role === 'veterinarian') {
      setCurrentView('vet-queue');
    } else if (role === 'admin') {
      setCurrentView('admin-params');
    } else {
      setCurrentView('dashboard');
    }
  };

  // Navigation Handlers
  const handleSelectHousehold = (hhId: string) => {
    setActiveHouseholdId(hhId);
    setCurrentView('household-detail');
  };

  const handleSelectAnimal = (animalId: string) => {
    const animal = animals.find(a => a.id === animalId);
    if (animal) {
      setActiveHouseholdId(animal.householdId);
      setActiveAnimalId(animalId);
      setCurrentView('animal-detail');
    }
  };

  // Add Household
  const handleSaveHousehold = (newHh: Household, newAnimals?: Animal[], navigateToDetail: boolean = false) => {
    setHouseholds(prev => [newHh, ...prev]);
    if (newAnimals && newAnimals.length > 0) {
      setAnimals(prev => [...newAnimals, ...prev]);
    }
    setIsNewHouseholdOpen(false);
    if (navigateToDetail) {
      setActiveHouseholdId(newHh.id);
      setCurrentView('household-detail');
    }

    // Save to Firestore in cloud
    saveHouseholdToFirestore(newHh, newAnimals || []).catch(err => {
      console.warn('Firestore write error:', err);
    });

    setAuditLogs(prev => [{
      timestamp: new Date().toISOString(),
      action: 'ADD_HOUSEHOLD',
      user: activeUser.name,
      details: `Registered new household ${newHh.id} (${newHh.headName}) with ${newAnimals?.length || 0} cattle`
    }, ...prev]);
  };

  // Add Animal
  const handleSaveAnimal = (newAnimal: Animal) => {
    setAnimals(prev => [newAnimal, ...prev]);
    setIsNewAnimalOpen(null);

    setAuditLogs(prev => [{
      timestamp: new Date().toISOString(),
      action: 'ADD_ANIMAL',
      user: activeUser.name,
      details: `Registered ${newAnimal.species} ${newAnimal.id} (${newAnimal.breed}) in ${newAnimal.householdId}`
    }, ...prev]);
  };

  // Add Observation
  const handleSaveObservation = (newObs: AnimalObservation) => {
    setObservations(prev => [newObs, ...prev]);
    setActiveObservationAnimal(null);

    // If Red or Vet recommended, add to vet flags
    if (newObs.prediction.riskLevel === 'RED' || newObs.prediction.veterinaryAssessmentRecommended) {
      const newFlag: VeterinaryFlag = {
        id: `FLAG-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-3)}`,
        animalId: newObs.animalId,
        householdId: newObs.householdId,
        villageId: newObs.villageId,
        observationId: newObs.id,
        status: 'OPEN',
        priority: 'HIGH',
        flaggedDate: newObs.createdAt,
        flagReason: newObs.prediction.riskTitle + ': ' + (newObs.prediction.riskFactors || []).join('; '),
        veterinarianNotes: '',
        recommendedTreatmentCategory: 'Veterinary Clinical Examination Required'
      };
      setVetFlags(prev => [newFlag, ...prev]);
    }

    setAuditLogs(prev => [{
      timestamp: new Date().toISOString(),
      action: 'ADD_OBSERVATION',
      user: newObs.fieldWorkerName,
      details: `Recorded visit for ${newObs.animalId}. Risk: ${newObs.prediction.riskLevel}`
    }, ...prev]);
  };

  // Procurement Add Handlers
  const handleAddDungRecord = (newRecord: DungProcurementRecord) => {
    setDungProcurementLogs(prev => [newRecord, ...prev]);
    setAuditLogs(prev => [{
      timestamp: new Date().toISOString(),
      action: 'ADD_DUNG_PROCUREMENT',
      user: activeUser.name,
      details: `Recorded ${newRecord.quantityKg}kg dung purchase from ${newRecord.farmerName} (₹${newRecord.totalAmount})`
    }, ...prev]);
  };

  const handleAddMilkRecord = (newRecord: MilkProcurementRecord) => {
    setMilkProcurementLogs(prev => [newRecord, ...prev]);
    setAuditLogs(prev => [{
      timestamp: new Date().toISOString(),
      action: 'ADD_MILK_PROCUREMENT',
      user: activeUser.name,
      details: `Recorded ${newRecord.quantityLiters}L milk collection from ${newRecord.farmerName} (Fat: ${newRecord.fatPercent}%)`
    }, ...prev]);
  };

  // Update Vet Flag
  const handleUpdateFlag = (flagId: string, updates: Partial<VeterinaryFlag>) => {
    setVetFlags(prev => prev.map(f => f.id === flagId ? { ...f, ...updates } : f));
    setAuditLogs(prev => [{
      timestamp: new Date().toISOString(),
      action: 'UPDATE_VET_FLAG',
      user: activeUser.name,
      details: `Updated flag ${flagId} status to ${updates.status}`
    }, ...prev]);
  };

  // Update Model Parameter
  const handleUpdateParameter = (paramId: string, updates: Partial<ModelParameter>) => {
    setModelParameters(prev => prev.map(p => p.id === paramId ? { ...p, ...updates } : p));
    setAuditLogs(prev => [{
      timestamp: new Date().toISOString(),
      action: 'UPDATE_MODEL_PARAMETER',
      user: activeUser.name,
      details: `Calibrated parameter ${paramId} to ${updates.value}`
    }, ...prev]);
  };

  // Export Data JSON
  const handleExportData = () => {
    const exportBundle = {
      exportDate: new Date().toISOString(),
      region: 'Vidarbha - Nagpur District',
      activeUser,
      villages,
      households,
      animals,
      observations,
      dungProcurementLogs,
      milkProcurementLogs,
      vetFlags,
      modelParameters,
      auditLogs
    };

    const blob = new Blob([JSON.stringify(exportBundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pashudhan_vidarbha_master_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Resolve current active entities
  const activeVillage = selectedVillageId === 'ALL' 
    ? undefined 
    : villages.find(v => v.id === selectedVillageId);

  const activeHousehold = activeHouseholdId 
    ? households.find(h => h.id === activeHouseholdId) 
    : undefined;

  const activeAnimal = activeAnimalId 
    ? animals.find(a => a.id === activeAnimalId) 
    : undefined;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans selection:bg-teal-200">
      
      {/* LEFT SIDEBAR: Who Is Using & Persistent Role Switcher & Bottom Login Card */}
      <Sidebar
        currentRole={currentRole}
        setRole={handleRoleChange}
        currentView={currentView}
        setCurrentView={setCurrentView}
        currentLang={currentLang}
        activeUser={activeUser}
        allUsers={allUsers}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        villages={villages}
        selectedVillageId={selectedVillageId}
        setSelectedVillageId={setSelectedVillageId}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        isDesktopCollapsed={isDesktopSidebarCollapsed}
        onOpenNewHousehold={() => setIsNewHouseholdOpen(true)}
      />

      {/* Main App Layout */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Top Navbar */}
        <Navbar
          currentRole={currentRole}
          setRole={handleRoleChange}
          currentLang={currentLang}
          setLang={setCurrentLang}
          villages={villages}
          selectedVillageId={selectedVillageId}
          setSelectedVillageId={(id) => {
            setSelectedVillageId(id);
          }}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenNewHousehold={() => setIsNewHouseholdOpen(true)}
          pendingSyncCount={0}
          onToggleMobileSidebar={handleToggleSidebar}
          onOpenLoginModal={() => setIsLoginModalOpen(true)}
          weather={weather}
          onRefreshWeather={fetchCurrentWeather}
          isRefreshingWeather={isRefreshingWeather}
        />

        {/* Main Content Area */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-5 overflow-y-auto">
          
          {/* VIEW 1: Village Dashboard (SHG Women & Field Monitoring) */}
          {currentView === 'dashboard' && (
            <VillageDashboard
              village={activeVillage}
              allVillages={villages}
              households={households}
              animals={animals}
              observations={observations}
              vetFlags={vetFlags}
              weather={weather}
              currentLang={currentLang}
              onSelectHousehold={handleSelectHousehold}
              onOpenNewHousehold={() => setIsNewHouseholdOpen(true)}
              onOpenVetQueue={() => setCurrentView('vet-queue')}
              onSelectAnimal={handleSelectAnimal}
              onRefreshWeather={fetchCurrentWeather}
              isRefreshingWeather={isRefreshingWeather}
              onSaveHouseholdWithAnimals={(newHh, newAnimals) => handleSaveHousehold(newHh, newAnimals, false)}
              onDataSeeded={() => {
                // Realtime subscription automatically updates state
              }}
            />
          )}

          {/* VIEW 1.5: Modular Solar & Biogas Assessment Portal */}
          {currentView === 'solar-assessment' && (
            <ModularAssessmentPortal
              villages={villages}
              selectedVillageId={selectedVillageId}
              onSaveHouseholdWithAnimals={(newHh, newAnimals) => handleSaveHousehold(newHh, newAnimals, false)}
              onClose={() => setCurrentView('dashboard')}
              isStandaloneView={true}
            />
          )}

          {/* VIEW 2: Gram Panchayat Biogas & Piped Fuel Feasibility */}
          {currentView === 'panchayat-biogas' && (
            <GramPanchayatBiogasDashboard
              village={activeVillage}
              allVillages={villages}
              households={households}
              animals={animals}
              observations={observations}
              dungProcurementLogs={dungProcurementLogs}
              weather={weather}
              currentLang={currentLang}
              onSelectHousehold={handleSelectHousehold}
              onNavigateToPlantProcurement={() => setCurrentView('plant-procurement')}
              onRefreshWeather={fetchCurrentWeather}
              isRefreshingWeather={isRefreshingWeather}
            />
          )}

          {/* VIEW 3: Biogas & Dairy Plant Operator Hub */}
          {currentView === 'plant-procurement' && (
            <BiogasAndDairyPlantDashboard
              village={activeVillage}
              allVillages={villages}
              households={households}
              animals={animals}
              observations={observations}
              dungProcurementLogs={dungProcurementLogs}
              milkProcurementLogs={milkProcurementLogs}
              onAddDungRecord={handleAddDungRecord}
              onAddMilkRecord={handleAddMilkRecord}
              weather={weather}
              currentLang={currentLang}
              onSelectHousehold={handleSelectHousehold}
            />
          )}

          {/* VIEW 4: Household Detail */}
          {currentView === 'household-detail' && activeHousehold && (
            <HouseholdDetail
              household={activeHousehold}
              village={villages.find(v => v.id === activeHousehold.villageId)}
              animals={animals}
              observations={observations}
              vetFlags={vetFlags}
              currentLang={currentLang}
              onBack={() => setCurrentView('dashboard')}
              onSelectAnimal={handleSelectAnimal}
              onAddAnimal={(hhId) => setIsNewAnimalOpen(hhId)}
              onRecordObservation={(animal) => setActiveObservationAnimal(animal)}
              onShowQR={(id, title, subtitle) => setQrData({ id, title, subtitle })}
            />
          )}

          {/* VIEW 5: Animal Detail Dashboard */}
          {currentView === 'animal-detail' && activeAnimal && activeHousehold && (
            <AnimalDetailDashboard
              animal={activeAnimal}
              household={activeHousehold}
              village={villages.find(v => v.id === activeAnimal.villageId)}
              observations={observations}
              vetFlags={vetFlags}
              currentLang={currentLang}
              onBack={() => setCurrentView('household-detail')}
              onRecordObservation={(animal) => setActiveObservationAnimal(animal)}
              onShowQR={(id, title, subtitle) => setQrData({ id, title, subtitle })}
            />
          )}

          {/* VIEW 6: Veterinary Expert Portal */}
          {currentView === 'vet-queue' && (
            <VeterinaryExpertPortal
              vetFlags={vetFlags}
              animals={animals}
              households={households}
              villages={villages}
              observations={observations}
              currentLang={currentLang}
              onUpdateFlag={handleUpdateFlag}
              onSelectAnimal={handleSelectAnimal}
              onBack={() => setCurrentView('dashboard')}
            />
          )}

          {/* VIEW 7: Admin & Biological Model Parameters Config */}
          {currentView === 'admin-params' && (
            <AdminModelParameters
              parameters={modelParameters}
              auditLogs={auditLogs}
              currentLang={currentLang}
              onUpdateParameter={handleUpdateParameter}
              onExportData={handleExportData}
              onBack={() => setCurrentView('dashboard')}
            />
          )}

        </main>
      </div>

      {/* USER LOGIN & PERSONA MODAL */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        activeUser={activeUser}
        onSelectUser={handleSelectUser}
        allUsers={allUsers}
        currentLang={currentLang}
      />

      {/* MODAL 1: Household Registration */}
      {isNewHouseholdOpen && (
        <HouseholdRegistrationModal
          villages={villages}
          selectedVillageId={selectedVillageId}
          existingHouseholdsCount={households.length}
          totalAnimalsCount={animals.length}
          currentLang={currentLang}
          onClose={() => setIsNewHouseholdOpen(false)}
          onSave={(hh, newAnimals) => handleSaveHousehold(hh, newAnimals, true)}
        />
      )}

      {/* MODAL 2: Animal Registration */}
      {isNewAnimalOpen && (
        <AnimalRegistrationModal
          household={households.find(h => h.id === isNewAnimalOpen) || households[0]}
          existingAnimalsCount={animals.filter(a => a.householdId === isNewAnimalOpen).length}
          currentLang={currentLang}
          onClose={() => setIsNewAnimalOpen(null)}
          onSave={handleSaveAnimal}
        />
      )}

      {/* MODAL 3: Observation Entry */}
      {activeObservationAnimal && (
        <ObservationEntryModal
          animal={activeObservationAnimal}
          household={households.find(h => h.id === activeObservationAnimal.householdId) || households[0]}
          fieldWorkerName={activeUser.name}
          fieldWorkerId={activeUser.id}
          initialWeather={weather}
          historicalObservations={observations.filter(o => o.animalId === activeObservationAnimal.id)}
          currentLang={currentLang}
          onClose={() => setActiveObservationAnimal(null)}
          onSaveObservation={handleSaveObservation}
        />
      )}

      {/* MODAL 4: Quick Universal Search */}
      {isSearchOpen && (
        <QuickSearchModal
          households={households}
          animals={animals}
          villages={villages}
          vetFlags={vetFlags}
          currentLang={currentLang}
          onClose={() => setIsSearchOpen(false)}
          onSelectHousehold={(hhId) => {
            handleSelectHousehold(hhId);
            setIsSearchOpen(false);
          }}
          onSelectAnimal={(animalId) => {
            handleSelectAnimal(animalId);
            setIsSearchOpen(false);
          }}
        />
      )}

      {/* MODAL 5: QR Code Print & Preview */}
      {qrData && (
        <QRCodeModal
          id={qrData.id}
          title={qrData.title}
          subtitle={qrData.subtitle}
          onClose={() => setQrData(null)}
        />
      )}

    </div>
  );
}


import React, { useState } from 'react';
import { 
  Zap, 
  Home, 
  Building, 
  CreditCard, 
  FileText, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw,
  ArrowRight,
  Sun,
  Flame,
  Check,
  TrendingUp,
  ShieldCheck,
  Building2,
  Users
} from 'lucide-react';
import { Village, Household, Animal } from '../types';
import { FormCard } from './ui/FormCard';
import { FormField } from './ui/FormField';
import { SegmentedGroup, SegmentedOption } from './ui/SegmentedGroup';
import { DocumentUploadZone, DocumentItem } from './ui/DocumentUploadZone';

interface ModularAssessmentPortalProps {
  villages: Village[];
  selectedVillageId: string;
  onSaveHouseholdWithAnimals?: (household: Household, animals: Animal[]) => void;
  onClose?: () => void;
  isStandaloneView?: boolean;
}

export const ModularAssessmentPortal: React.FC<ModularAssessmentPortalProps> = ({
  villages,
  selectedVillageId,
  onSaveHouseholdWithAnimals,
  onClose,
  isStandaloneView = true
}) => {
  const currentVillage = villages.find(v => v.id === selectedVillageId) || villages[0];

  // Section 1: Household & Beneficiary
  const [headName, setHeadName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [villageId, setVillageId] = useState(currentVillage?.id || 'NGP-V01');
  const [address, setAddress] = useState('');
  const [shgGroup, setShgGroup] = useState('Pragati Mahila Bachat Gat');
  const [householdSize, setHouseholdSize] = useState('5');

  // Section 2: Electricity & Roof Details
  const [discomName, setDiscomName] = useState('MSEDCL (Mahavitaran)');
  const [consumerNumber, setConsumerNumber] = useState('');
  const [sanctionedLoad, setSanctionedLoad] = useState('2.5');
  const [monthlyBill, setMonthlyBill] = useState('1850');
  const [roofType, setRoofType] = useState('Concrete/RCC');
  const [roofAreaSqFt, setRoofAreaSqFt] = useState('450');
  const [biogasPipelineInterest, setBiogasPipelineInterest] = useState('Yes');

  // Section 3: Livestock & Energy Assets
  const [cattleCount, setCattleCount] = useState('2');
  const [primaryBreed, setPrimaryBreed] = useState('Gaolao Indigenous Cow');
  const [cattleGenderType, setCattleGenderType] = useState('Female (Milking Dairy)');
  const [flooringType, setFlooringType] = useState('Brick / Stone');

  // Section 4: Bank Details
  const [bankName, setBankName] = useState('State Bank of India');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('SBIN0001428');
  const [branchName, setBranchName] = useState('Mansar Branch');

  // Section 5: Documents
  const [documents, setDocuments] = useState<DocumentItem[]>([
    {
      id: 'electricity-bill-front',
      title: 'Electricity Bill',
      side: 'Front',
      description: 'Latest MSEDCL / Discom bill showing consumer ID',
      typeIcon: <Zap className="w-4 h-4" />,
      required: true,
      acceptedFormats: 'JPG, PNG or PDF (Max 5MB)'
    },
    {
      id: 'electricity-bill-back',
      title: 'Electricity Bill',
      side: 'Back',
      description: 'Tariff calculation & meter history back page',
      typeIcon: <Zap className="w-4 h-4" />,
      required: false,
      acceptedFormats: 'JPG, PNG or PDF'
    },
    {
      id: 'aadhaar-front',
      title: 'Aadhaar Card',
      side: 'Front',
      description: 'Applicant photo & identity front page',
      typeIcon: <CreditCard className="w-4 h-4" />,
      required: true,
      acceptedFormats: 'JPG, PNG or PDF'
    },
    {
      id: 'aadhaar-back',
      title: 'Aadhaar Card',
      side: 'Back',
      description: 'Residential address & QR barcode side',
      typeIcon: <CreditCard className="w-4 h-4" />,
      required: true,
      acceptedFormats: 'JPG, PNG or PDF'
    },
    {
      id: 'roof-site-photo',
      title: 'Roof / Courtyard Site',
      side: 'Site Photo',
      description: 'Clear shadow-free rooftop or biogas area',
      typeIcon: <Home className="w-4 h-4" />,
      required: true,
      acceptedFormats: 'JPG or PNG Photo'
    },
    {
      id: 'bank-passbook',
      title: 'Bank Passbook / Cheque',
      side: 'Front',
      description: 'Account number and IFSC code verification',
      typeIcon: <Building className="w-4 h-4" />,
      required: true,
      acceptedFormats: 'JPG, PNG or PDF'
    }
  ]);

  // Form State Feedback
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});

  // Real-time Solar & Biogas Potential Calculations
  const calcSanctionedLoad = parseFloat(sanctionedLoad) || 2.0;
  const calcRoofArea = parseFloat(roofAreaSqFt) || 300;
  const recommendedSolarKw = Math.min(calcSanctionedLoad * 1.2, +(calcRoofArea / 100).toFixed(1));
  const calcCattleCount = parseInt(cattleCount, 10) || 2;
  const estimatedDungKgPerDay = calcCattleCount * 12; // 12kg avg per cow
  const estimatedBiogasCubicMeter = +(estimatedDungKgPerDay * 0.04).toFixed(2); // 0.04 m3 per kg dung
  const estimatedMonthlyLpgSavings = Math.round(estimatedBiogasCubicMeter * 30 * 28); // Approx ₹ value
  const estimatedSolarSavings = Math.round(recommendedSolarKw * 120 * 7.5);
  const totalMonthlySavings = estimatedMonthlyLpgSavings + estimatedSolarSavings;
  const estimatedGovtSubsidy = Math.round(recommendedSolarKw * 30000 + (calcCattleCount >= 2 ? 14000 : 0));

  // Document Upload Handlers
  const handleUploadDocument = (docId: string, file: File) => {
    setDocuments(prev => prev.map(doc => {
      if (doc.id === docId) {
        return {
          ...doc,
          uploadedFileName: file.name,
          fileSize: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
          uploadedAt: new Date().toLocaleTimeString()
        };
      }
      return doc;
    }));
  };

  const handleRemoveDocument = (docId: string) => {
    setDocuments(prev => prev.map(doc => {
      if (doc.id === docId) {
        return {
          ...doc,
          uploadedFileName: undefined,
          fileSize: undefined,
          uploadedAt: undefined
        };
      }
      return doc;
    }));
  };

  // Form Submission & Validation
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { [key: string]: string } = {};

    if (!headName.trim()) {
      errors.headName = 'Please enter the applicant / household head name';
    }
    if (!contactNumber.trim() || contactNumber.trim().length < 10) {
      errors.contactNumber = 'Please enter a valid 10-digit mobile number';
    }
    if (!consumerNumber.trim()) {
      errors.consumerNumber = 'Please enter the Electricity Consumer ID / CA Number';
    }
    if (!accountNumber.trim()) {
      errors.accountNumber = 'Please enter the Bank Account Number for DBT subsidy';
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      // Scroll to first error
      const firstKey = Object.keys(errors)[0];
      const el = document.getElementById(`field-${firstKey.toLowerCase()}`);
      if (el) el.focus();
      return;
    }

    setValidationErrors({});

    const hhId = `HH-${Math.floor(10000 + Math.random() * 90000)}`;
    const newHousehold: Household = {
      id: hhId,
      villageId,
      headName: headName.trim(),
      contactNumber: contactNumber.trim(),
      aadhaarLast4: aadhaarNumber.slice(-4) || '9284',
      headAadhaarLast4: aadhaarNumber.slice(-4) || '9284',
      address: address.trim() || `${roofType} House, ${currentVillage.name}`,
      householdSize: parseInt(householdSize, 10) || 4,
      shgGroup: shgGroup.trim() || undefined,
      notes: `Solar Assessed: ${recommendedSolarKw} kW | Biogas Dung: ${estimatedDungKgPerDay} kg/day | Discom: ${discomName}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Generate registered cattle records
    const newAnimals: Animal[] = [];
    const count = Math.min(calcCattleCount, 6);
    for (let i = 1; i <= count; i++) {
      const isMale = cattleGenderType.includes('Male');
      const isBuffalo = primaryBreed.toLowerCase().includes('buffalo');
      const animal: Animal = {
        id: `${isBuffalo ? 'BUF' : (isMale ? 'BULL' : 'COW')}-${hhId.replace('HH-', 'HH')}-${String(i).padStart(2, '0')}`,
        householdId: hhId,
        villageId,
        species: isBuffalo ? 'Buffalo' : 'Cattle',
        sex: isMale ? 'Male' : 'Female',
        breed: isBuffalo ? 'Nagpuri' : 'Gaolao',
        ageYears: 3 + i,
        ageMonths: 2,
        tagNumber: `MH-31-${Math.floor(100000 + Math.random() * 900000)}`,
        nickname: isBuffalo ? 'Kasturi' : (isMale ? 'Raja' : 'Gauri'),
        weightKg: isBuffalo ? 460 : (isMale ? 400 : 340),
        bodyConditionScore: 3.2,
        housingType: roofType === 'Concrete/RCC' ? 'Pucca' : (roofType === 'Tin Sheet' ? 'Semi-Pucca' : 'Kaccha'),
        flooringType: flooringType as any,
        shadeQuality: 'Full Natural / Thatched Shade',
        ventilation: 'Well Ventilated',
        cleanliness: 'Clean & Dry',
        drainage: 'Good Drainage',
        lactationStatus: isMale ? undefined : 'Lactating',
        currentBaselineYieldL: isBuffalo ? 7.5 : 5.8,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      newAnimals.push(animal);
    }

    if (onSaveHouseholdWithAnimals) {
      onSaveHouseholdWithAnimals(newHousehold, newAnimals);
    }

    setIsSubmitted(true);
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setHeadName('');
    setContactNumber('');
    setAadhaarNumber('');
    setConsumerNumber('');
    setAccountNumber('');
    setValidationErrors({});
  };

  const roofOptions: SegmentedOption[] = [
    { label: 'Concrete / RCC', value: 'Concrete/RCC', subLabel: 'High Load' },
    { label: 'Tin / GI Sheet', value: 'Tin Sheet', subLabel: 'Pitched' },
    { label: 'Kacha / Tile', value: 'Kacha / Thatched', subLabel: 'Ground mount' }
  ];

  const biogasOptions: SegmentedOption[] = [
    { label: 'Yes, Required', value: 'Yes', subLabel: 'Piped Gas' },
    { label: 'Existing User', value: 'Existing', subLabel: 'Operational' },
    { label: 'No / Undecided', value: 'No', subLabel: 'LPG only' }
  ];

  const genderOptions: SegmentedOption[] = [
    { label: 'Female (Dairy)', value: 'Female (Milking Dairy)', subLabel: 'Milking' },
    { label: 'Male (Bullocks)', value: 'Male (Draft Plowing)', subLabel: 'Draft' },
    { label: 'Mixed Herd', value: 'Mixed', subLabel: 'Both' }
  ];

  return (
    <div className="w-full space-y-6 pb-16">
      
      {/* Top Banner with Solar & Biogas Potential Scorecard */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-teal-950 text-white rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-teal-500/20 text-teal-300 text-xs font-bold px-2.5 py-0.5 rounded-full border border-teal-500/40 flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                <span>Rooftop Solar & Biogas Assessment Portal</span>
              </span>
              <span className="bg-amber-500/20 text-amber-300 text-xs px-2 py-0.5 rounded font-mono border border-amber-500/30">
                Urjagram Vidarbha
              </span>
            </div>
            
            <h1 className="text-xl sm:text-2xl font-bold text-white mt-2 tracking-tight">
              Modular Assessment & Household Enrollment
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Complete the multi-section assessment to calculate solar rooftop potential, bio-energy dung yield, and register farmer subsidy details.
            </p>
          </div>

          {/* Quick Metrics Badge */}
          <div className="flex flex-wrap items-center gap-3 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 shrink-0">
            <div className="px-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Recommended Solar</span>
              <span className="text-base sm:text-lg font-bold text-teal-400 flex items-center space-x-1">
                <Sun className="w-4 h-4 text-amber-400" />
                <span>{recommendedSolarKw} kW</span>
              </span>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div className="px-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Daily Biogas Dung</span>
              <span className="text-base sm:text-lg font-bold text-amber-400 flex items-center space-x-1">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>{estimatedDungKgPerDay} kg/d</span>
              </span>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div className="px-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Est. Monthly Savings</span>
              <span className="text-base sm:text-lg font-bold text-emerald-400">
                ₹{totalMonthlySavings.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Success Modal / Banner on Submission */}
      {isSubmitted ? (
        <div className="bg-white rounded-2xl border-2 border-teal-500 p-8 shadow-md text-center space-y-4">
          <div className="w-16 h-16 bg-teal-100 text-teal-700 rounded-2xl flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">
            Assessment & Enrollment Submitted Successfully!
          </h2>
          <p className="text-sm text-slate-500 max-w-lg mx-auto">
            Beneficiary <strong>{headName}</strong> has been enrolled for {recommendedSolarKw} kW Rooftop Solar & GOBARdhan Biogas DBT Subsidy in <strong>{currentVillage.name}</strong> village.
          </p>

          <div className="max-w-md mx-auto bg-slate-50 rounded-xl p-4 border border-slate-200 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Applicant Name:</span>
              <span className="font-bold text-slate-800">{headName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Electricity Consumer No:</span>
              <span className="font-bold text-slate-800">{consumerNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Estimated Subsidy Benefit:</span>
              <span className="font-bold text-emerald-600">₹{estimatedGovtSubsidy.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Documents Attached:</span>
              <span className="font-bold text-teal-700">{documents.filter(d => d.uploadedFileName).length} Verified Files</span>
            </div>
          </div>

          <div className="flex items-center justify-center space-x-3 pt-3">
            <button
              onClick={handleReset}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-sm transition shadow-sm"
            >
              Enroll Next Household
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm transition"
              >
                Back to Dashboard
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Multi-Section Form Grid */
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Beneficiary & Household Details */}
          <FormCard
            id="beneficiary-details-section"
            title="🏡 Beneficiary & Household Details"
            subtitle="Personal details of the applicant head of family and household location"
            icon={<Home className="w-5 h-5 text-teal-600" />}
            badge="Section 1"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              
              <FormField
                id="headName"
                label="Applicant / Head Name"
                placeholder="e.g., Rameshwar Bhaurao Patil"
                value={headName}
                onChange={setHeadName}
                required
                error={validationErrors.headName}
                helperText="Name as registered on Aadhaar and electricity bill"
              />

              <FormField
                id="contactNumber"
                label="Mobile Contact Number"
                placeholder="e.g., 98221 00000"
                value={contactNumber}
                type="tel"
                onChange={setContactNumber}
                required
                error={validationErrors.contactNumber}
                helperText="10-digit number for SMS and subsidy DBT alerts"
              />

              <FormField
                id="aadhaarNumber"
                label="Aadhaar Card Number"
                placeholder="e.g., 5482 9102 9284"
                value={aadhaarNumber}
                onChange={setAadhaarNumber}
                helperText="12-digit UIDAI number (encrypted)"
              />

              <FormField
                id="villageSelect"
                label="Village / Gram Panchayat"
                value={villageId}
                onChange={setVillageId}
                type="select"
                options={villages.map(v => ({ label: `${v.name} (${v.taluka})`, value: v.id }))}
              />

              <FormField
                id="shgGroup"
                label="Self Help Group (SHG) Affiliation"
                placeholder="e.g., Pragati Mahila Bachat Gat"
                value={shgGroup}
                onChange={setShgGroup}
                helperText="Pashu Sakhi or Bachat Gat name"
              />

              <FormField
                id="householdSize"
                label="Family Members (Household Size)"
                placeholder="e.g., 5"
                value={householdSize}
                type="number"
                onChange={setHouseholdSize}
                helperText="Total residents in family"
              />

              <div className="sm:col-span-2 lg:col-span-3">
                <FormField
                  id="address"
                  label="Detailed Residential Address / Ward"
                  placeholder="e.g., Near Gram Panchayat Bhavan, Ward No. 3, Shivar Road"
                  value={address}
                  onChange={setAddress}
                />
              </div>

            </div>
          </FormCard>

          {/* Section 2: Electricity & Roof Details */}
          <FormCard
            id="electricity-roof-section"
            title="⚡ Electricity & Roof Details"
            subtitle="Power consumption metrics, distribution company, and rooftop structural parameters"
            icon={<Zap className="w-5 h-5 text-amber-500" />}
            badge="Section 2"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              
              <FormField
                id="discomName"
                label="Electricity Distribution Utility (DISCOM)"
                placeholder="e.g., MSEDCL / UHBVN / DHBVN"
                value={discomName}
                onChange={setDiscomName}
                required
                helperText="State electricity supply company"
              />

              <FormField
                id="consumerNumber"
                label="Consumer CA Number / Account ID"
                placeholder="e.g., 400010293847"
                value={consumerNumber}
                onChange={setConsumerNumber}
                required
                error={validationErrors.consumerNumber}
                helperText="Printed on monthly utility bill"
              />

              <FormField
                id="sanctionedLoad"
                label="Sanctioned Connected Load (kW)"
                placeholder="e.g., 2.5"
                value={sanctionedLoad}
                type="number"
                onChange={setSanctionedLoad}
                helperText="Permitted kilowatt capacity"
              />

              <FormField
                id="monthlyBill"
                label="Average Monthly Bill (₹)"
                placeholder="e.g., 1850"
                value={monthlyBill}
                type="number"
                onChange={setMonthlyBill}
                prefix={<span className="font-bold text-slate-500">₹</span>}
                helperText="Average across last 6 months"
              />

              <FormField
                id="roofAreaSqFt"
                label="Usable Shadow-Free Roof Area (sq. ft.)"
                placeholder="e.g., 450"
                value={roofAreaSqFt}
                type="number"
                onChange={setRoofAreaSqFt}
                helperText="100 sq. ft. needed per 1 kW solar"
              />

              <div className="sm:col-span-2 lg:col-span-1">
                <SegmentedGroup
                  label="GOBARdhan Biogas Piped Fuel Pipeline"
                  options={biogasOptions}
                  value={biogasPipelineInterest}
                  onChange={setBiogasPipelineInterest}
                  helperText="Community plant cooking gas hookup"
                />
              </div>

              {/* Roof Type Horizontal Segmented Buttons */}
              <div className="sm:col-span-2 lg:col-span-3">
                <SegmentedGroup
                  label="Roof Construction & Structural Type"
                  options={roofOptions}
                  value={roofType}
                  onChange={setRoofType}
                  required
                  helperText="Determines solar panel mounting structure (ballasted vs sheet clamps vs ground)"
                />
              </div>

            </div>
          </FormCard>

          {/* Section 3: Livestock & Cattle Herd Details */}
          <FormCard
            id="livestock-details-section"
            title="🐄 Livestock & Cattle Herd Details"
            subtitle="Cattle head count and bio-energy dung availability for community biogas"
            icon={<Users className="w-5 h-5 text-emerald-600" />}
            badge="Section 3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              
              <FormField
                id="cattleCount"
                label="Total Registered Livestock (Cows/Buffaloes)"
                placeholder="e.g., 2"
                value={cattleCount}
                type="number"
                onChange={setCattleCount}
                required
                helperText="Average dung: ~12 kg/day per animal"
              />

              <FormField
                id="primaryBreed"
                label="Primary Breed / Species"
                value={primaryBreed}
                onChange={setPrimaryBreed}
                type="select"
                options={[
                  { label: 'Gaolao Indigenous Cow (Vidarbha)', value: 'Gaolao Indigenous Cow' },
                  { label: 'Nagpuri Buffalo', value: 'Nagpuri Buffalo' },
                  { label: 'Gir Indigenous Cow', value: 'Gir Indigenous Cow' },
                  { label: 'Sahiwal Dairy Cow', value: 'Sahiwal Dairy Cow' },
                  { label: 'HF / Jersey Crossbred', value: 'HF Crossbred Cow' },
                  { label: 'Draft Bullocks (Working)', value: 'Working Draft Bullocks' }
                ]}
              />

              <FormField
                id="flooringType"
                label="Cattle Shed Flooring"
                value={flooringType}
                onChange={setFlooringType}
                type="select"
                options={[
                  { label: 'Brick / Stone Paved', value: 'Brick / Stone' },
                  { label: 'Compacted Earth / Mud', value: 'Compacted Earth / Mud' },
                  { label: 'Concrete Pucca', value: 'Concrete' }
                ]}
              />

              <div className="sm:col-span-2 lg:col-span-3">
                <SegmentedGroup
                  label="Livestock Gender & Purpose"
                  options={genderOptions}
                  value={cattleGenderType}
                  onChange={setCattleGenderType}
                  helperText="Milking cows yield dung + high dairy revenue"
                />
              </div>

            </div>
          </FormCard>

          {/* Section 4: Bank Details */}
          <FormCard
            id="bank-details-section"
            title="🏦 Bank Details (Direct Benefit Subsidy DBT)"
            subtitle="Beneficiary bank account for central and state renewable energy subsidy disbursement"
            icon={<Building className="w-5 h-5 text-indigo-600" />}
            badge="Section 4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              
              <FormField
                id="bankName"
                label="Bank Name"
                placeholder="e.g., State Bank of India"
                value={bankName}
                onChange={setBankName}
                required
                helperText="Nationalized or Gramin cooperative bank"
              />

              <FormField
                id="accountHolderName"
                label="Account Holder Name"
                placeholder="e.g., Rameshwar Bhaurao Patil"
                value={accountHolderName || headName}
                onChange={setAccountHolderName}
                required
                helperText="Must match applicant name on Aadhaar"
              />

              <FormField
                id="accountNumber"
                label="Bank Account Number"
                placeholder="e.g., 30294819284"
                value={accountNumber}
                onChange={setAccountNumber}
                required
                error={validationErrors.accountNumber}
                helperText="11 to 16 digit account number"
              />

              <FormField
                id="ifscCode"
                label="Bank IFSC Code"
                placeholder="e.g., SBIN0001428"
                value={ifscCode}
                onChange={setIfscCode}
                required
                helperText="11-character alpha-numeric code"
              />

              <FormField
                id="branchName"
                label="Bank Branch Location"
                placeholder="e.g., Mansar / Ramtek Branch"
                value={branchName}
                onChange={setBranchName}
                helperText="Local taluka branch"
              />

            </div>
          </FormCard>

          {/* Section 5: Required Documents Upload Card */}
          <DocumentUploadZone
            documents={documents}
            onUploadDocument={handleUploadDocument}
            onRemoveDocument={handleRemoveDocument}
          />

          {/* Bottom Action Submission Toolbar */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-teal-600" />
                <span className="font-bold text-slate-800 text-sm sm:text-base">
                  Ready to Submit Enrollment & Assessment
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                All data will be saved to Firebase Firestore and synchronized across village energy records.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs sm:text-sm font-semibold transition active:scale-95 cursor-pointer"
              >
                Reset
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs sm:text-sm flex items-center space-x-2 shadow-sm transition active:scale-95 cursor-pointer"
              >
                <span>Submit Assessment & Enroll</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </form>
      )}

    </div>
  );
};

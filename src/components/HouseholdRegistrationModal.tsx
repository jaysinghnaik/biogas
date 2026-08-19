import React from 'react';
import { SHGOpenHouseholdCattleRegistry } from './SHGOpenHouseholdCattleRegistry';
import { Household, Animal, Village, SupportedLanguage } from '../types';

interface HouseholdRegistrationModalProps {
  villages: Village[];
  selectedVillageId: string;
  existingHouseholdsCount: number;
  totalAnimalsCount?: number;
  currentLang: SupportedLanguage;
  onClose: () => void;
  onSave: (household: Household, animals?: Animal[]) => void;
}

export const HouseholdRegistrationModal: React.FC<HouseholdRegistrationModalProps> = ({
  villages,
  selectedVillageId,
  existingHouseholdsCount,
  totalAnimalsCount = 0,
  currentLang,
  onClose,
  onSave
}) => {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="max-w-4xl w-full my-auto">
        <SHGOpenHouseholdCattleRegistry
          villages={villages}
          selectedVillageId={selectedVillageId}
          existingHouseholdsCount={existingHouseholdsCount}
          totalAnimalsCount={totalAnimalsCount}
          currentLang={currentLang}
          isEmbedded={false}
          onClose={onClose}
          onSave={(household, animals) => {
            onSave(household, animals);
            onClose();
          }}
        />
      </div>
    </div>
  );
};

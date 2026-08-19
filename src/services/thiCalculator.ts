import { HeatStressCategory, ModelParameter } from '../types';

/**
 * THI Calculation for Livestock in Nagpur/Vidarbha Region
 * 
 * Standard NRC / Thom formula:
 * THI = (1.8 * Ta + 32) - (0.55 - 0.0055 * RH) * (1.8 * Ta - 26)
 * 
 * Where:
 * Ta = Ambient dry-bulb temperature (°C)
 * RH = Relative Humidity (%)
 */
export function calculateTHI(tempC: number, humidityPercent: number): number {
  const ta = tempC;
  const rh = Math.max(0, Math.min(100, humidityPercent));
  
  const thi = (1.8 * ta + 32) - (0.55 - 0.0055 * rh) * (1.8 * ta - 26);
  return Math.round(thi * 10) / 10;
}

/**
 * Determine heat stress category based on configurable thresholds
 */
export function getHeatStressCategory(
  thi: number, 
  species: 'Cattle' | 'Buffalo' | 'Other' = 'Cattle',
  customThresholds?: { mild: number; moderate: number; severe: number; extreme: number }
): HeatStressCategory {
  // Buffaloes have higher melanin skin and fewer sweat glands, slightly lower thermal threshold
  const offset = species === 'Buffalo' ? -2 : 0;

  const mild = (customThresholds?.mild ?? 72) + offset;
  const moderate = (customThresholds?.moderate ?? 79) + offset;
  const severe = (customThresholds?.severe ?? 89) + offset;
  const extreme = (customThresholds?.extreme ?? 98) + offset;

  if (thi < mild) return 'NORMAL';
  if (thi < moderate) return 'MILD_STRESS';
  if (thi < severe) return 'MODERATE_STRESS';
  if (thi < extreme) return 'SEVERE_STRESS';
  return 'EXTREME_DANGER';
}

export function getHeatStressDescription(category: HeatStressCategory): {
  label: string;
  badgeColor: string;
  advice: string;
} {
  switch (category) {
    case 'NORMAL':
      return {
        label: 'Comfort Zone (Normal)',
        badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        advice: 'Comfortable thermal environment. Maintain standard feeding and clean water.',
      };
    case 'MILD_STRESS':
      return {
        label: 'Mild Heat Stress',
        badgeColor: 'bg-yellow-100 text-yellow-800 border-yellow-300',
        advice: 'Respiration rate may slightly increase. Provide unrestricted cool drinking water in shade.',
      };
    case 'MODERATE_STRESS':
      return {
        label: 'Moderate Heat Stress',
        badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
        advice: 'Drop in dry matter intake expected. Offer shade, water sprinkling, and feed during cooler hours (early morning/night).',
      };
    case 'SEVERE_STRESS':
      return {
        label: 'Severe Heat Stress',
        badgeColor: 'bg-orange-100 text-orange-800 border-orange-300',
        advice: 'Substantial production loss expected. Implement active cooling (fans/foggers), increase mineral & electrolyte access.',
      };
    case 'EXTREME_DANGER':
      return {
        label: 'Extreme Heat Danger',
        badgeColor: 'bg-red-100 text-red-800 border-red-300',
        advice: 'Critical risk of heat stroke. Immediate wet gunny bags, shade, cool water dousing, and close monitoring required.',
      };
  }
}

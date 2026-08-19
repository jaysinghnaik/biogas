import { RecommendationTemplate, AnimalObservation, Animal } from '../types';

export const APPROVED_RECOMMENDATIONS: RecommendationTemplate[] = [
  {
    id: 'REC-HEAT-01',
    title: 'Thermal Stress Alleviation & Water Management',
    category: 'HEAT_STRESS',
    triggerCondition: 'THI >= 79 or Severe Heat Stress',
    adviceEn: 'Ensure uninterrupted access to cool, fresh drinking water placed in shade (adult dairy cattle require 70-100 L/day during Vidarbha summer). Provide thatched or agricultural shade netting, sprinkle cool water during peak heat hours (12 PM - 3 PM), and offer nutrient-dense feed during early morning and late evening.',
    adviceMr: 'उन्हाळ्यात जनावरांना सावलीत भरपूर आणि थंड पिण्याचे पाणी २४ तास उपलब्ध करून द्या (दिवसाला ७०-१०० लिटर). गोठ्यावर गवताचे किंवा पाचटाचे आच्छादन घाला, दुपारी १२ ते ३ दरम्यान जनावरांच्या अंगावर पाणी शिंपडा आणि थंड वेळेत (सकाळी लवकर व रात्री) चारा द्या.',
    adviceHi: 'गर्मी के मौसम में पशुओं को छाया में चौबीसों घंटे साफ और ठंडा पीने का पानी उपलब्ध कराएं (प्रतिदिन 70-100 लीटर)। बाड़े पर फूस/घास की छाया बनाएं, दोपहर में पानी का छिड़काव करें और सुबह-शाम ठंडक के समय चारा खिलाएं।',
    warningSigns: ['Continuous open-mouth panting', 'Excessive salivation / drooling', 'Body temperature > 103°F (39.4°C)', 'Complete refusal of feed'],
    vetEscalationRule: 'If animal remains recumbent, pants continuously with tongue extended, or does not drink water for >12 hours, request urgent veterinary intervention.',
    reviewedBy: 'Dr. S. K. Deshmukh (MVSc, Animal Husbandry Dept. Vidarbha)',
    reviewDate: '2026-05-15'
  },
  {
    id: 'REC-NUTR-01',
    title: 'Balanced Ration & Mineral Supplementation',
    category: 'NUTRITION',
    triggerCondition: 'Milk yield below expected or low green fodder availability',
    adviceEn: 'Ration should consist of 2/3 dry fodder (soybean/wheat straw) and 1/3 chopped green fodder (Hybrid Napier/Maize), along with 1 kg compound concentrate for body maintenance plus 400g per liter of milk produced. Add 40-50g area-specific mineral mixture and 30g common salt daily.',
    adviceMr: 'आहारात २/३ भाग सुका चारा (सोयाबीन/गहू भुसा) व १/३ भाग हिरवा चारा (नेपियर/मका) द्यावा. शरीराच्या पोषणासाठी १ किलो व प्रति लिटर दुधासाठी ४०० ग्रॅम संतुलित पशुखाद्य द्या. दररोज ४०-५० ग्रॅम खनिज मिश्रण (Mineral Mixture) आणि ३० ग्रॅम मीठ चाऱ्यात मिसळून द्या.',
    adviceHi: 'दैनिक चारे में 2/3 हिस्सा सूखा चारा और 1/3 हिस्सा हरा चारा शामिल करें। शरीर के रखरखाव हेतु 1 किलो तथा प्रति लीटर दूध पर 400 ग्राम संतुलित दाना दें। प्रतिदिन 40-50 ग्राम खनिज मिश्रण (Mineral Mixture) और 30 ग्राम सादा नमक जरूर खिलाएं।',
    warningSigns: ['Protruding ribs / BCS < 2.0', 'Pica (eating soil, plastic, or wood)', 'Dull coat and delayed estrus'],
    vetEscalationRule: 'If milk yield drops >30% despite adequate feeding, consult the local veterinary hospital for subclinical ketosis, parasitic burden, or metabolic screening.',
    reviewedBy: 'Dr. Anjali Patil (PhD Animal Nutrition, MAFSU Nagpur)',
    reviewDate: '2026-06-01'
  },
  {
    id: 'REC-UDDER-01',
    title: 'Udder Hygiene & Subclinical Mastitis Prevention',
    category: 'LACTATION',
    triggerCondition: 'Milk flakes, clots, udder warmth, or sudden milk drop',
    adviceEn: 'Clean udder with clean lukewarm water and wipe completely dry before milking. Practice full-hand milking (avoid knuckling). Apply post-milking teat dip with 0.5% povidone-iodine solution. Do not allow animal to sit on dirty wet flooring for 30 minutes after milking.',
    adviceMr: 'दोहन करण्यापूर्वी कास स्वच्छ पाण्याने धुवून कोरड्या कपड्याने पुसावी. पूर्ण हाताने (Full-hand) धार काढावी (अंगठ्याचा दाब देऊ नये). दूध काढल्यानंतर कासेचे दांडे जंतुनाशक द्रावणात बुडवावेत. दूध काढल्यानंतर अर्धा तास गाई-म्हशींना खाली ओल्या जागेवर बसू देऊ नये.',
    adviceHi: 'दूध निकालने से पहले थनों को साफ पानी से धोकर सूखे साफ कपड़े से पोंछें। पूरे हाथ से दुहाई करें (अंगूठा न मोड़ें)। दुहाई के बाद थनों को रोगाणुरोधक घोल में डुबोएं और दुहाई के तुरंत बाद 30 मिनट तक पशु को गीली जगह पर बैठने न दें।',
    warningSigns: ['Hard or swollen quarter', 'Clots, flakes, or blood in milk', 'Animal kicks during milking due to pain', 'Hot udder surface'],
    vetEscalationRule: 'Urgent veterinary referral required immediately upon seeing clots, discoloration, or swelling to prevent permanent quarter damage (Mastitis).',
    reviewedBy: 'Dr. V. B. Joshi (Senior Veterinary Officer, Nagpur)',
    reviewDate: '2026-06-10'
  },
  {
    id: 'REC-DUNG-01',
    title: 'Digestive Health & Dung Consistency Management',
    category: 'DUNG_ANOMALY',
    triggerCondition: 'Loose dung, mucus, or severe dung reduction',
    adviceEn: 'Inspect water source for contamination. Avoid sudden shifts in ration (introduce new concentrates or lush green legumes gradually over 5-7 days). Ensure adequate coarse dry fiber to stimulate healthy rumen motility. Monitor hydration by skin-tenting check.',
    adviceMr: 'पिण्याच्या पाण्याची स्वच्छता तपासा. खाद्यामध्ये अचानक मोठा बदल करू नका (नवीन खाद्य ५-७ दिवसांत हळूहळू सुरू करा). पचनक्रिया सुरळीत राहण्यासाठी आहारात पुरेसा सुका चारा असावा. जनावराच्या शरीरातील पाण्याची पातळी (डीहायड्रेशन) तपासा.',
    adviceHi: 'पीने के पानी की स्वच्छता सुनिश्चित करें। आहार में अचानक बदलाव न करें (नया दाना 5-7 दिनों में धीरे-धीरे शुरू करें)। पाचन ठीक रखने के लिए सूखा चारा पर्याप्त मात्रा में दें। डिहाइड्रेशन के लक्षणों पर नजर रखें।',
    warningSigns: ['Watery diarrhea with foul odor', 'Mucus or blood streaks in dung', 'Sunken eyes and severe weakness', 'Complete cessation of dung for >24 hrs'],
    vetEscalationRule: 'Immediate veterinary referral required if diarrhea is accompanied by fever, blood, or severe depression, or if animal is bloated / unable to defecate.',
    reviewedBy: 'Dr. M. R. Kapse (Livestock Development Officer)',
    reviewDate: '2026-07-02'
  }
];

export function matchRecommendations(
  observation: AnimalObservation, 
  animal: Animal
): RecommendationTemplate[] {
  const matches: RecommendationTemplate[] = [];

  if (observation.weather.thi >= 79 || observation.weather.heatStressCategory !== 'NORMAL') {
    const heatRec = APPROVED_RECOMMENDATIONS.find(r => r.category === 'HEAT_STRESS');
    if (heatRec) matches.push(heatRec);
  }

  if (
    observation.prediction.milkStatus === 'BELOW_EXPECTED' ||
    observation.feeding.greenFodderKg < 5 ||
    observation.feeding.concentrateKg < 1.0
  ) {
    const nutrRec = APPROVED_RECOMMENDATIONS.find(r => r.category === 'NUTRITION');
    if (nutrRec) matches.push(nutrRec);
  }

  if (
    observation.milk?.milkAppearance !== 'Normal White / Creamy' ||
    observation.milk?.udderCondition !== 'Normal & Soft'
  ) {
    const udderRec = APPROVED_RECOMMENDATIONS.find(r => r.category === 'LACTATION');
    if (udderRec) matches.push(udderRec);
  }

  if (
    observation.dung.appearance !== 'Normal Formation' ||
    observation.prediction.dungStatus === 'BELOW_EXPECTED'
  ) {
    const dungRec = APPROVED_RECOMMENDATIONS.find(r => r.category === 'DUNG_ANOMALY');
    if (dungRec) matches.push(dungRec);
  }

  // Fallback to basic nutrition if none matched
  if (matches.length === 0) {
    matches.push(APPROVED_RECOMMENDATIONS[1]);
  }

  return matches;
}

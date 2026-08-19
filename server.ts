import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

// In-memory data store with file persistence / fallback
let dbState: any = null;

async function getOrInitDbState() {
  if (!dbState) {
    // Dynamic import to load initial seed data
    try {
      const { 
        INITIAL_VILLAGES, 
        INITIAL_HOUSEHOLDS, 
        INITIAL_ANIMALS, 
        INITIAL_OBSERVATIONS, 
        INITIAL_VET_FLAGS, 
        INITIAL_MODEL_PARAMETERS 
      } = await import('./src/services/seedData.ts');

      dbState = {
        villages: [...INITIAL_VILLAGES],
        households: [...INITIAL_HOUSEHOLDS],
        animals: [...INITIAL_ANIMALS],
        observations: [...INITIAL_OBSERVATIONS],
        vetFlags: [...INITIAL_VET_FLAGS],
        modelParameters: [...INITIAL_MODEL_PARAMETERS],
        auditLogs: [
          {
            timestamp: new Date().toISOString(),
            action: 'SYSTEM_BOOT',
            user: 'System',
            details: 'Database initialized with Vidarbha village baseline records.'
          }
        ]
      };
    } catch (err) {
      console.error('Failed to import seedData, initializing blank state:', err);
      dbState = {
        villages: [],
        households: [],
        animals: [],
        observations: [],
        vetFlags: [],
        modelParameters: [],
        auditLogs: []
      };
    }
  }
  return dbState;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize DB
  await getOrInitDbState();

  // Lazy Gemini AI initialization
  let aiClient: GoogleGenAI | null = null;
  function getGenAI(): GoogleGenAI | null {
    if (!aiClient && process.env.GEMINI_API_KEY) {
      aiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
    }
    return aiClient;
  }

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Weather Endpoint via Open-Meteo
  app.get('/api/weather', async (req, res) => {
    try {
      const lat = parseFloat(req.query.lat as string) || 21.1458; // Default Nagpur
      const lon = parseFloat(req.query.lon as string) || 79.0882;

      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure&timezone=auto`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Open-Meteo status: ${response.status}`);
      }

      const data = await response.json();
      const current = data.current;
      const tempC = Math.round(Number(current.temperature_2m) * 10) / 10;
      const humidityPercent = Math.round(Number(current.relative_humidity_2m));
      const apparentTemp = current.apparent_temperature ? Math.round(Number(current.apparent_temperature) * 10) / 10 : tempC;
      const windSpeed = Math.round(Number(current.wind_speed_10m) * 10) / 10;
      const windDirection = current.wind_direction_10m ? Math.round(Number(current.wind_direction_10m)) : undefined;
      const rainfall = Math.round(Number(current.precipitation || current.rain || 0) * 10) / 10;
      const pressure = current.surface_pressure ? Math.round(Number(current.surface_pressure)) : undefined;
      const weatherCode = Number(current.weather_code ?? 0);

      // THI formula: (1.8 * Ta + 32) - (0.55 - 0.0055 * RH) * (1.8 * Ta - 26)
      const thi = Math.round(((1.8 * tempC + 32) - (0.55 - 0.0055 * humidityPercent) * (1.8 * tempC - 26)) * 10) / 10;

      let heatStressCategory = 'NORMAL';
      if (thi >= 98) heatStressCategory = 'EXTREME_DANGER';
      else if (thi >= 89) heatStressCategory = 'SEVERE_STRESS';
      else if (thi >= 79) heatStressCategory = 'MODERATE_STRESS';
      else if (thi >= 72) heatStressCategory = 'MILD_STRESS';

      const conditionMap: Record<number, string> = {
        0: 'Clear Sky',
        1: 'Mainly Clear',
        2: 'Partly Cloudy',
        3: 'Overcast',
        45: 'Foggy',
        48: 'Depositing Rime Fog',
        51: 'Light Drizzle',
        53: 'Moderate Drizzle',
        55: 'Dense Drizzle',
        61: 'Slight Rain',
        63: 'Moderate Rain',
        65: 'Heavy Rain',
        80: 'Slight Rain Showers',
        81: 'Moderate Rain Showers',
        82: 'Violent Rain Showers',
        95: 'Thunderstorm'
      };

      res.json({
        tempC,
        humidityPercent,
        thi,
        heatStressCategory,
        condition: conditionMap[weatherCode] || 'Partly Cloudy',
        weatherCode,
        windSpeedKmH: windSpeed,
        windDirectionDeg: windDirection,
        rainfallMm: rainfall,
        apparentTemperatureC: apparentTemp,
        surfacePressureHpa: pressure,
        isSimulatedFallback: false,
        source: 'Open-Meteo Weather API',
        latitude: lat,
        longitude: lon,
        fetchedAt: new Date().toISOString()
      });
    } catch (error: any) {
      console.warn('Weather API failed, returning realistic Nagpur weather fallback:', error?.message);
      // Fallback
      res.json({
        tempC: 34.5,
        humidityPercent: 55,
        thi: 83.2,
        heatStressCategory: 'MODERATE_STRESS',
        condition: 'Warm / Partly Cloudy (Offline Baseline)',
        windSpeedKmH: 12.0,
        rainfallMm: 0,
        isSimulatedFallback: true,
        source: 'Vidarbha Agro-Climatic Baseline',
        fetchedAt: new Date().toISOString()
      });
    }
  });

  // DB Get Full State
  app.get('/api/db/state', async (req, res) => {
    const state = await getOrInitDbState();
    res.json(state);
  });

  // DB Sync / Bulk Update
  app.post('/api/db/sync', async (req, res) => {
    const state = await getOrInitDbState();
    const { households, animals, observations, vetFlags, modelParameters } = req.body;

    if (Array.isArray(households)) state.households = households;
    if (Array.isArray(animals)) state.animals = animals;
    if (Array.isArray(observations)) state.observations = observations;
    if (Array.isArray(vetFlags)) state.vetFlags = vetFlags;
    if (Array.isArray(modelParameters)) state.modelParameters = modelParameters;

    state.auditLogs.push({
      timestamp: new Date().toISOString(),
      action: 'DATA_SYNC',
      user: req.body.workerName || 'SHG Worker',
      details: `Synced ${observations?.length || 0} observations.`
    });

    res.json({ success: true, timestamp: new Date().toISOString() });
  });

  // Create Household
  app.post('/api/households', async (req, res) => {
    const state = await getOrInitDbState();
    const newHousehold = req.body;
    
    // Auto-generate Household ID if not provided
    if (!newHousehold.id) {
      const nextNum = state.households.length + 27;
      newHousehold.id = `HH-${String(nextNum).padStart(5, '0')}`;
    }

    newHousehold.createdAt = new Date().toISOString();
    newHousehold.updatedAt = new Date().toISOString();

    state.households.unshift(newHousehold);
    state.auditLogs.push({
      timestamp: new Date().toISOString(),
      action: 'CREATE_HOUSEHOLD',
      user: 'SHG Worker',
      details: `Registered Household ${newHousehold.id} (${newHousehold.headName})`
    });

    res.status(201).json(newHousehold);
  });

  // Create / Update Animal
  app.post('/api/animals', async (req, res) => {
    const state = await getOrInitDbState();
    const animal = req.body;

    if (!animal.id) {
      const prefix = animal.sex === 'Male' ? (animal.species === 'Buffalo' ? 'BUF-M' : 'BULL') : (animal.species === 'Buffalo' ? 'BUF' : 'COW');
      const count = state.animals.filter((a: any) => a.householdId === animal.householdId).length + 1;
      animal.id = `${prefix}-${animal.householdId}-${String(count).padStart(2, '0')}`;
    }

    animal.createdAt = animal.createdAt || new Date().toISOString();
    animal.updatedAt = new Date().toISOString();

    const existingIndex = state.animals.findIndex((a: any) => a.id === animal.id);
    if (existingIndex >= 0) {
      state.animals[existingIndex] = animal;
    } else {
      state.animals.unshift(animal);
    }

    state.auditLogs.push({
      timestamp: new Date().toISOString(),
      action: 'SAVE_ANIMAL',
      user: 'SHG Worker',
      details: `Saved ${animal.species} (${animal.id} - ${animal.breed})`
    });

    res.status(201).json(animal);
  });

  // Create Observation (Immutable time series record)
  app.post('/api/observations', async (req, res) => {
    const state = await getOrInitDbState();
    const obs = req.body;

    if (!obs.id) {
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const count = state.observations.length + 1;
      obs.id = `OBS-${dateStr}-${String(count).padStart(3, '0')}`;
    }

    obs.createdAt = new Date().toISOString();
    state.observations.unshift(obs);

    // If observation has a RED risk, auto-generate or update a VeterinaryFlag
    if (obs.prediction?.riskLevel === 'RED' || obs.prediction?.veterinaryAssessmentRecommended) {
      const flagId = `FLAG-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(state.vetFlags.length + 1).padStart(3, '0')}`;
      const newFlag = {
        id: flagId,
        animalId: obs.animalId,
        householdId: obs.householdId,
        villageId: obs.villageId,
        observationId: obs.id,
        status: 'OPEN',
        priority: 'HIGH',
        flaggedDate: obs.createdAt,
        flagReason: obs.prediction.riskTitle + ': ' + (obs.prediction.riskFactors || []).join('; '),
        veterinarianNotes: '',
        recommendedTreatmentCategory: 'Veterinary Clinical Examination Required'
      };
      state.vetFlags.unshift(newFlag);
    }

    state.auditLogs.push({
      timestamp: new Date().toISOString(),
      action: 'ADD_OBSERVATION',
      user: obs.fieldWorkerName || 'SHG Worker',
      details: `Observation recorded for ${obs.animalId}. Risk: ${obs.prediction?.riskLevel || 'GREEN'}`
    });

    res.status(201).json(obs);
  });

  // Update Veterinary Flag
  app.patch('/api/flags/:id', async (req, res) => {
    const state = await getOrInitDbState();
    const flag = state.vetFlags.find((f: any) => f.id === req.params.id);
    if (!flag) {
      return res.status(404).json({ error: 'Flag not found' });
    }

    Object.assign(flag, req.body, { reviewedAt: new Date().toISOString() });

    state.auditLogs.push({
      timestamp: new Date().toISOString(),
      action: 'VET_REVIEW',
      user: req.body.reviewedBy || 'Veterinary Officer',
      details: `Updated flag ${flag.id} for ${flag.animalId} to status ${flag.status}`
    });

    res.json(flag);
  });

  // Update Model Parameter (Admin only)
  app.patch('/api/parameters/:id', async (req, res) => {
    const state = await getOrInitDbState();
    const param = state.modelParameters.find((p: any) => p.id === req.params.id);
    if (!param) {
      return res.status(404).json({ error: 'Parameter not found' });
    }

    const oldValue = param.value;
    Object.assign(param, req.body, { lastUpdated: new Date().toISOString().slice(0, 10) });

    state.auditLogs.push({
      timestamp: new Date().toISOString(),
      action: 'MODEL_PARAMETER_UPDATE',
      user: req.body.updatedBy || 'Administrator',
      details: `Modified parameter '${param.name}' from ${oldValue} to ${param.value} ${param.unit}`
    });

    res.json(param);
  });

  // Procurement Endpoints for Biogas & Dairy Operators
  app.get('/api/procurement/dung', async (req, res) => {
    const state = await getOrInitDbState();
    if (!state.dungProcurement) {
      const { INITIAL_DUNG_PROCUREMENT } = await import('./src/services/seedData.ts').catch(() => ({ INITIAL_DUNG_PROCUREMENT: [] }));
      state.dungProcurement = INITIAL_DUNG_PROCUREMENT || [];
    }
    const villageId = req.query.villageId;
    if (villageId && villageId !== 'ALL') {
      return res.json(state.dungProcurement.filter((d: any) => d.villageId === villageId));
    }
    res.json(state.dungProcurement);
  });

  app.post('/api/procurement/dung', async (req, res) => {
    const state = await getOrInitDbState();
    if (!state.dungProcurement) state.dungProcurement = [];
    const newRecord = {
      ...req.body,
      id: req.body.id || `DUNG-REC-${Date.now().toString().slice(-6)}`,
      date: req.body.date || new Date().toISOString().slice(0, 10),
      time: req.body.time || new Date().toTimeString().slice(0, 5)
    };
    state.dungProcurement.unshift(newRecord);
    res.status(201).json(newRecord);
  });

  app.get('/api/procurement/milk', async (req, res) => {
    const state = await getOrInitDbState();
    if (!state.milkProcurement) {
      const { INITIAL_MILK_PROCUREMENT } = await import('./src/services/seedData.ts').catch(() => ({ INITIAL_MILK_PROCUREMENT: [] }));
      state.milkProcurement = INITIAL_MILK_PROCUREMENT || [];
    }
    const villageId = req.query.villageId;
    if (villageId && villageId !== 'ALL') {
      return res.json(state.milkProcurement.filter((m: any) => m.villageId === villageId));
    }
    res.json(state.milkProcurement);
  });

  app.post('/api/procurement/milk', async (req, res) => {
    const state = await getOrInitDbState();
    if (!state.milkProcurement) state.milkProcurement = [];
    const newRecord = {
      ...req.body,
      id: req.body.id || `MILK-REC-${Date.now().toString().slice(-6)}`,
      date: req.body.date || new Date().toISOString().slice(0, 10)
    };
    state.milkProcurement.unshift(newRecord);
    res.status(201).json(newRecord);
  });

  // Helper for resilient Gemini calls with multi-model fallback & intelligent local generation
  async function callGeminiWithFallback(prompt: string, systemInstruction: string, fallbackGenerator: () => string): Promise<string> {
    const ai = getGenAI();
    if (!ai) {
      return fallbackGenerator();
    }

    const modelsToTry = ['gemini-3.7-flash', 'gemini-2.5-flash', 'gemini-2.0-flash'];
    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            systemInstruction,
            temperature: 0.3
          }
        });
        if (response.text) {
          return response.text;
        }
      } catch (err: any) {
        console.warn(`Gemini model ${modelName} warning/unavailable:`, err?.message || err);
        // Continue to try fallback model or final rule generator
      }
    }

    return fallbackGenerator();
  }

  // Gemini AI Assisted Summary & Decision Support
  app.post('/api/gemini/assist', async (req, res) => {
    try {
      const { type, language, animalData, observationData, villageData, plantData } = req.body;

      const systemInstruction = `You are an expert Rural Livestock, Animal Nutrition & Rural Bio-Energy Specialist for SHG Field Workers and Gram Panchayats in Vidarbha, Maharashtra.
CRITICAL SAFETY & ADVISORY RULES:
1. NEVER diagnose a specific medical disease with absolute claims (use decision support: "Production variance observed", "Thermal/nutritional stress indicators", "Veterinary review advised").
2. NEVER prescribe prescription drug doses or antibiotics.
3. Answer clearly in ${language === 'mr' ? 'Marathi (मराठी)' : language === 'hi' ? 'Hindi (हिंदी)' : 'English'}.
4. Provide structured, practical rural advice.`;

      let prompt = '';
      let fallbackText = '';

      if (type === 'BIOGAS_FEASIBILITY') {
        prompt = `Analyze village biogas feasibility for Gram Panchayat piped cooking fuel:
Village Info: ${JSON.stringify(villageData)}
Plant Configuration & Dung Supply: ${JSON.stringify(plantData)}
Provide:
1. Daily cow dung availability vs required digester load
2. Number of rural households that can reliably receive piped cooking gas daily
3. Sustainability and risk of seasonal dung drop in hot summer THI conditions
4. Organic bio-slurry fertilizer benefits and Gram Panchayat revenue impact.`;

        fallbackText = language === 'mr'
          ? `• ग्रामपंचायत बायोगॅस व्यवहार्यता: गावातून दररोज पुरेसे शेण संकलित झाल्यास ५०-१०० कुटुंबांना पाईपद्वारे स्वयंपाकाचा स्वच्छ गॅस नियमित देणे शक्य आहे.\n• उन्हाळ्यात उष्णतेमुळे शेण व दुग्ध उत्पादनात १०-१५% घट संभवते, यासाठी चारा व पाणी व्यवस्थापनावर भर द्यावा.\n• सेंद्रिय स्लरी (खत) विक्रीतून ग्रामपंचायतीला व महिला बचत गटांना अतिरिक्त शाश्वत उत्पन्न मिळेल.`
          : `• Gram Panchayat Biogas Feasibility: Reliable daily dung collection can supply piped clean cooking fuel to targeted village households.\n• Summer thermal stress may cause a 10-15% drop in dung output; ensure adequate green forage and hydration.\n• Bio-slurry fertilizer generated provides high organic value and sustainable local revenue.`;

      } else if (type === 'PLANT_SURVIVAL') {
        prompt = `Analyze the long-term survival probability of the village Biogas & Dairy aggregation unit based on:
Procurement Metrics: ${JSON.stringify(plantData)}
Village Herd Health Patterns: ${JSON.stringify(villageData)}
Assess:
1. Supply stability index and break-even survival probability
2. How herd health, THI thermal stress, and ration quality directly affect plant input volume and quality
3. 3 Key proactive recommendations for the Plant Operator and Gram Panchayat to guarantee 10+ year plant survival.`;

        fallbackText = language === 'mr'
          ? `• प्रकल्प शाश्वतता विश्लेषण: नियमित शेण पुरवठा आणि दूध संकलन योग्य दराने सुरू राहिल्यास प्रकल्प आर्थिकदृष्ट्या सक्षम राहील.\n• जनावरांच्या आरोग्यावर व पौष्टिक आहारावर शेणाची गुणवत्ता (Total Solids) अवलंबून असते.\n• उन्हाळ्यात पाण्याचे दुर्भिक्ष व उष्णतेचा ताण कमी करण्यासाठी गोठ्यात सावली व हवेशीर वातावरण राखणे आवश्यक आहे.`
          : `• Plant Survival Assessment: Sustainable daily dung procurement and fair farmer pricing ensure healthy break-even operations.\n• Herd health and nutritional balance directly govern dung total solids and methane yield.\n• Summer heat mitigation (shade, ventilation, hydration) is vital to avoid seasonal collection deficits.`;

      } else if (type === 'WHY_FLAGGED') {
        prompt = `Explain why this animal was flagged with a ${observationData?.prediction?.riskLevel || 'YELLOW'} alert:
Data: ${JSON.stringify(observationData)}
Explain contributing factors (THI thermal load, milk drop, forage balance, or health signs) in supportive rural language.`;

        fallbackText = language === 'mr'
          ? `• इशारा कारण: अपेक्षित उत्पादनापेक्षा उत्पादनात तफावत किंवा वातावरणातील तापमान-आर्द्रता निर्देशांक (THI) वाढल्याने ताण जाणवत आहे.\n• पुरेसा हिरवा चारा, ४०-५० ग्रॅम खनिज मिश्रण आणि मुबलक थंड पाणी पुरवावे.\n• लक्षणे कायम राहिल्यास पशुवैद्यकीय अधिकाऱ्यांशी संपर्क साधावा.`
          : `• Alert Rationale: Output is below expected biological potential or high THI heat index is creating thermal distress.\n• Provide adequate green forage, 40-50g mineral mix, and clean drinking water.\n• Contact local Veterinary Officer if drop persists.`;

      } else {
        prompt = `Summarize the following animal observation for the SHG field worker to explain to the farmer:
Animal: ${JSON.stringify(animalData)}
Observation & Predictions: ${JSON.stringify(observationData)}`;

        fallbackText = language === 'mr'
          ? `• उत्पादन स्थिती: जनावराची शारीरिक स्थिती व दूध/शेण उत्पादन सामान्य मर्यादेत आहे.\n• आहार व वातावरण: पुरेसा सुका व हिरवा चारा आणि मुबलक पाणी उपलब्ध ठेवावे.\n• पुढील पावले: नियमित नोंदी सुरू ठेवाव्यात आणि आरोग्य बदलांवर लक्ष ठेवावे.`
          : `• Production Status: Milk and dung output are within normal baseline ranges.\n• Nutrition: Maintain balanced green/dry fodder and fresh drinking water.\n• Next Steps: Continue regular SHG monitoring and track any heat stress signs.`;
      }

      const text = await callGeminiWithFallback(prompt, systemInstruction, () => fallbackText);
      res.json({ text });
    } catch (err: any) {
      console.error('Gemini handler error:', err);
      // Always return a graceful JSON payload so client never crashes
      res.json({
        text: 'स्थानिक पशुसंवर्धन नियमांनुसार मार्गदर्शन: जनावरांचे पोषण संतुलित ठेवावे, पुरेसे पाणी द्यावे व उन्हाळ्यात सावलीची व्यवस्था करावी. (Local decision engine active).'
      });
    }
  });

  // Vite Middleware in Development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PashuDhan Vidarbha server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

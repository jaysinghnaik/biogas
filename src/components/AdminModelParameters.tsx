import React, { useState } from 'react';
import { 
  Sliders, 
  FileText, 
  Download, 
  ArrowLeft
} from 'lucide-react';
import { ModelParameter, SupportedLanguage } from '../types';
import { bText } from '../services/translations';

interface AdminModelParametersProps {
  parameters: ModelParameter[];
  auditLogs: Array<{ timestamp: string; action: string; user: string; details: string }>;
  currentLang: SupportedLanguage;
  onUpdateParameter: (id: string, updates: Partial<ModelParameter>) => void;
  onExportData: () => void;
  onBack: () => void;
}

export const AdminModelParameters: React.FC<AdminModelParametersProps> = ({
  parameters,
  auditLogs,
  currentLang,
  onUpdateParameter,
  onExportData,
  onBack
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'THI_HEAT_STRESS' | 'BREED_BASELINE' | 'DUNG_WASTE' | 'RISK_THRESHOLD'>('ALL');
  const [editingParam, setEditingParam] = useState<ModelParameter | null>(null);
  const [editValue, setEditValue] = useState<number>(0);
  const [editRationale, setEditRationale] = useState<string>('');

  const filteredParams = parameters.filter(p => {
    if (selectedCategory === 'ALL') return true;
    return p.category === selectedCategory;
  });

  const handleStartEdit = (param: ModelParameter) => {
    setEditingParam(param);
    setEditValue(param.value);
    setEditRationale(param.fieldCalibrationNotes || '');
  };

  const handleSaveEdit = () => {
    if (!editingParam) return;
    onUpdateParameter(editingParam.id, {
      value: Number(editValue),
      fieldCalibrationNotes: editRationale,
      version: editingParam.version + 1,
      lastUpdated: new Date().toISOString().slice(0, 10)
    });
    setEditingParam(null);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-slate-600 hover:text-emerald-800 text-sm font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{bText('Back to Overview', 'मुख्य पृष्ठावर परत जा', currentLang)}</span>
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={onExportData}
            className="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-3 py-1.5 rounded-lg font-medium border border-slate-300 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{bText('Export Backup (JSON)', 'डेटा बॅकअप (JSON)', currentLang)}</span>
          </button>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-emerald-950 text-white rounded-2xl p-6 shadow-sm border border-indigo-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-indigo-500 text-white text-xs px-2 py-0.5 rounded font-extrabold uppercase">
                {bText('Model Parameter Calibration', 'गणितीय मॉडेल मापदंड कॅलिब्रेशन', currentLang)}
              </span>
              <span className="text-indigo-200 text-xs">
                {bText('Empirical Research Configurator', 'क्षेत्रीय संशोधन संरचना', currentLang)}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1 text-white">
              {bText('Biological Constants & Calibration Engine', 'जैविक स्थिरांक व कॅलिब्रेशन इंजिन', currentLang)}
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200 mt-1 max-w-2xl leading-relaxed">
              {bText(
                'Equations are treated as configurable field models, not hardcoded dogmas. Livestock researchers can adjust coefficients based on ongoing field calibrations.',
                'सर्व समीकरणे लवचिक व बदलण्यायोग्य आहेत. संशोधक प्रत्यक्ष क्षेत्रीय निरीक्षणांवर आधारित गुणांक समायोजित करू शकतात.',
                currentLang
              )}
            </p>
          </div>

          <div className="bg-indigo-900/60 p-3.5 rounded-xl border border-indigo-700 text-xs">
            <span className="text-indigo-300 block">{bText('Total Active Parameters', 'सक्रिय मापदंड संख्या', currentLang)}</span>
            <span className="text-2xl font-extrabold text-white">
              {parameters.length} {bText('Configs', 'मापदंड', currentLang)}
            </span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 overflow-x-auto bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        {[
          { id: 'ALL', en: 'All Parameters', mr: 'सर्व मापदंड' },
          { id: 'THI_HEAT_STRESS', en: 'THI & Heat Stress', mr: 'THI व उष्णता ताण' },
          { id: 'BREED_BASELINE', en: 'Breed Yield Baselines', mr: 'जातीनुसार उत्पादन प्रमाण' },
          { id: 'DUNG_WASTE', en: 'Dung & Biogas Factors', mr: 'शेण व बायोगॅस घटक' },
          { id: 'RISK_THRESHOLD', en: 'Risk Thresholds', mr: 'धोका पातळी मर्यादा' },
        ].map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${
              selectedCategory === cat.id
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {bText(cat.en, cat.mr, currentLang)}
          </button>
        ))}
      </div>

      {/* Parameter Cards Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm">
            {bText(`Configurable Parameters (${filteredParams.length})`, `कॅलिब्रेशन मापदंड (${filteredParams.length})`, currentLang)}
          </h3>
          <span className="text-xs text-slate-500">
            {bText('Click "Edit" to modify coefficients', 'बदलासाठी "संपादन" वर क्लिक करा', currentLang)}
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredParams.map(param => (
            <div key={param.id} className="p-4 sm:p-5 hover:bg-slate-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-900 text-base">{param.name}</span>
                  <span className="font-mono text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-semibold">
                    {param.id}
                  </span>
                  <span className="text-[10px] bg-indigo-50 text-indigo-800 px-2 py-0.5 rounded font-bold uppercase border border-indigo-200">
                    {param.category.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs text-slate-400">v{param.version}</span>
                </div>
                
                <p className="text-xs text-slate-600 mt-1">
                  {param.description}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-2">
                  <span>{bText('Range:', 'मर्यादा:', currentLang)} <strong className="text-slate-700">{param.minAllowed} – {param.maxAllowed} {param.unit}</strong></span>
                  <span>{bText('Last Updated:', 'अद्ययावत तारीख:', currentLang)} <strong className="text-slate-700">{param.lastUpdated}</strong></span>
                  {param.fieldCalibrationNotes && (
                    <span className="italic text-indigo-700">{bText('Rationale:', 'कारण:', currentLang)} {param.fieldCalibrationNotes}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-4 shrink-0">
                <div className="text-right bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200">
                  <span className="text-[11px] text-slate-400 block font-medium">{bText('Current Value', 'सध्याचे मूल्य', currentLang)}</span>
                  <span className="font-extrabold text-slate-900 text-base">
                    {param.value} <span className="text-xs font-semibold text-slate-500">{param.unit}</span>
                  </span>
                </div>

                <button
                  onClick={() => handleStartEdit(param)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 rounded-xl font-bold text-xs shadow transition flex items-center space-x-1.5"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>{bText('Edit', 'बदला', currentLang)}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Audit Log Trail */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50">
          <h3 className="font-bold text-slate-800 text-sm flex items-center space-x-2">
            <FileText className="w-4 h-4 text-indigo-600" />
            <span>{bText('System & Model Audit Trail', 'सिस्टम व मॉडेल ऑडिट नोंदवही', currentLang)}</span>
          </h3>
        </div>

        <div className="p-4 divide-y divide-slate-100 max-h-60 overflow-y-auto text-xs">
          {auditLogs.map((log, idx) => (
            <div key={idx} className="py-2.5 flex items-start justify-between">
              <div>
                <span className="font-bold text-slate-800">{log.action}</span> by <strong className="text-indigo-700">{log.user}</strong>
                <p className="text-slate-600 mt-0.5">{log.details}</p>
              </div>
              <span className="text-slate-400 whitespace-nowrap ml-4">
                {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Parameter Modal */}
      {editingParam && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-indigo-900 text-white px-5 py-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                {bText('Calibrate Parameter:', 'मापदंड कॅलिब्रेशन:', currentLang)} {editingParam.name}
              </h2>
              <button onClick={() => setEditingParam(null)} className="text-indigo-200 hover:text-white text-lg font-bold">✕</button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs text-slate-600">{editingParam.description}</p>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {bText('New Calibrated Value', 'नवीन सुधारित मूल्य', currentLang)} ({editingParam.unit}):
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={editingParam.minAllowed}
                  max={editingParam.maxAllowed}
                  value={editValue}
                  onChange={(e) => setEditValue(Number(e.target.value))}
                  className="w-full text-sm font-bold rounded-lg border border-slate-300 p-2 focus:ring-2 focus:ring-indigo-600"
                />
                <span className="text-[11px] text-slate-500">
                  {bText(`Allowed range: ${editingParam.minAllowed} – ${editingParam.maxAllowed} ${editingParam.unit}`, `मान्य मर्यादा: ${editingParam.minAllowed} – ${editingParam.maxAllowed} ${editingParam.unit}`, currentLang)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {bText('Scientific Rationale / Field Trial Reference:', 'वैज्ञानिक कारण / क्षेत्रीय चाचणी संदर्भ:', currentLang)}
                </label>
                <textarea
                  rows={3}
                  placeholder={bText('e.g. Adjusted based on Summer 2025 Nagpur field trial data on Gaolao cows...', 'उदा. उन्हाळी चाचणी व गवळाऊ गाईंच्या नोंदीनुसार बदल...', currentLang)}
                  value={editRationale}
                  onChange={(e) => setEditRationale(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingParam(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  {bText('Cancel', 'रद्द करा', currentLang)}
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-xl font-bold text-xs shadow"
                >
                  {bText('Save Parameter', 'मापदंड जतन करा', currentLang)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

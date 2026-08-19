import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  Camera, 
  Trash2, 
  Eye, 
  Image as ImageIcon,
  Zap,
  CreditCard,
  Building,
  Tag
} from 'lucide-react';
import { FormCard } from './FormCard';

export interface DocumentItem {
  id: string;
  title: string;
  description: string;
  side?: 'Front' | 'Back' | 'Single' | 'Site Photo';
  typeIcon: React.ReactNode;
  required: boolean;
  acceptedFormats: string;
  uploadedFileName?: string;
  uploadedAt?: string;
  fileSize?: string;
  previewUrl?: string;
}

interface DocumentUploadZoneProps {
  documents: DocumentItem[];
  onUploadDocument: (docId: string, file: File) => void;
  onRemoveDocument: (docId: string) => void;
  className?: string;
}

export const DocumentUploadZone: React.FC<DocumentUploadZoneProps> = ({
  documents,
  onUploadDocument,
  onRemoveDocument,
  className = ''
}) => {
  const [activeUploadId, setActiveUploadId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTriggerUpload = (docId: string) => {
    setActiveUploadId(docId);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeUploadId) {
      onUploadDocument(activeUploadId, file);
    }
  };

  const uploadedCount = documents.filter(d => d.uploadedFileName).length;
  const requiredCount = documents.filter(d => d.required).length;

  return (
    <FormCard
      id="required-documents-card"
      title="📄 Required Documents"
      subtitle="Upload clear digital copies or photographs (JPG, PNG, or PDF up to 5MB)"
      icon={<FileText className="w-5 h-5 text-teal-600" />}
      badge={`${uploadedCount}/${documents.length} Uploaded`}
      badgeColor={uploadedCount >= requiredCount ? 'bg-teal-50 text-teal-700 border-teal-200' : 'bg-amber-50 text-amber-700 border-amber-200'}
      className={className}
    >
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*,application/pdf"
        className="hidden"
      />

      {/* Grid of Document Upload Blocks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {documents.map((doc) => {
          const isUploaded = !!doc.uploadedFileName;

          return (
            <div
              key={doc.id}
              className={`rounded-xl border transition-all duration-200 flex flex-col justify-between overflow-hidden ${
                isUploaded
                  ? 'border-teal-300 bg-teal-50/20'
                  : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {/* Document Block Top Info */}
              <div className="p-3.5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      isUploaded ? 'bg-teal-100 text-teal-700' : 'bg-slate-200/80 text-slate-600'
                    }`}>
                      {doc.typeIcon}
                    </div>
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="font-bold text-xs text-slate-800">
                          {doc.title}
                        </span>
                        {doc.side && (
                          <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded font-medium">
                            {doc.side}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                        {doc.description}
                      </p>
                    </div>
                  </div>

                  {doc.required && !isUploaded && (
                    <span className="text-[10px] text-rose-500 font-bold bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded">
                      Required
                    </span>
                  )}
                </div>

                {/* Upload Status Preview Box */}
                <div className="mt-3">
                  {isUploaded ? (
                    <div className="bg-white p-2.5 rounded-lg border border-teal-200 flex items-center justify-between">
                      <div className="flex items-center space-x-2 min-w-0">
                        <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-800 truncate">
                            {doc.uploadedFileName}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {doc.fileSize || '1.4 MB'} • Verified
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveDocument(doc.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 transition"
                        title="Remove file"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div 
                      onClick={() => handleTriggerUpload(doc.id)}
                      className="border border-dashed border-slate-300 rounded-lg p-3 text-center cursor-pointer hover:bg-slate-100/80 transition flex flex-col items-center justify-center space-y-1"
                    >
                      <UploadCloud className="w-5 h-5 text-slate-400" />
                      <span className="text-[11px] font-medium text-slate-600">
                        Click or Drag to Upload
                      </span>
                      <span className="text-[9px] text-slate-400">
                        {doc.acceptedFormats}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Neat Upload Action Trigger Underneath */}
              <div className="px-3.5 py-2 bg-slate-100/60 border-t border-slate-200/60 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-medium">
                  {isUploaded ? 'Status: Uploaded' : 'Pending upload'}
                </span>
                
                <button
                  type="button"
                  onClick={() => handleTriggerUpload(doc.id)}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg transition flex items-center space-x-1 cursor-pointer ${
                    isUploaded 
                      ? 'bg-slate-200 text-slate-700 hover:bg-slate-300' 
                      : 'bg-teal-600 text-white hover:bg-teal-500 shadow-2xs'
                  }`}
                >
                  <Camera className="w-3 h-3" />
                  <span>{isUploaded ? 'Replace' : 'Upload'}</span>
                </button>
              </div>

            </div>
          );
        })}
      </div>

      <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200/70 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-teal-500" />
          <span>All documents are securely encrypted and stored for direct benefit transfer (DBT) verification.</span>
        </div>
        <span className="font-semibold text-slate-700 hidden sm:inline">Max 5MB per file</span>
      </div>
    </FormCard>
  );
};

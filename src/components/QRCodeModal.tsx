import React from 'react';
import { X, Download, Printer, QrCode } from 'lucide-react';

interface QRCodeModalProps {
  id: string;
  title: string;
  subtitle: string;
  onClose: () => void;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  id,
  title,
  subtitle,
  onClose
}) => {
  // Generate deterministic visual matrix for QR representation
  const size = 21;
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  
  const cells: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      // Corner finder patterns
      const isCorner1 = (r < 7 && c < 7);
      const isCorner2 = (r < 7 && c >= size - 7);
      const isCorner3 = (r >= size - 7 && c < 7);

      if (isCorner1 || isCorner2 || isCorner3) {
        const localR = r < 7 ? r : r - (size - 7);
        const localC = c < 7 ? c : c - (size - 7);
        const isBorder = localR === 0 || localR === 6 || localC === 0 || localC === 6;
        const isCenter = localR >= 2 && localR <= 4 && localC >= 2 && localC <= 4;
        row.push(isBorder || isCenter);
      } else {
        // Pseudo-random deterministic fill based on hash
        const val = (r * 13 + c * 17 + hash) % 3 === 0 || (r === c);
        row.push(val);
      }
    }
    cells.push(row);
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-slate-200 overflow-hidden text-center p-6 space-y-4">
        
        <div className="flex items-center justify-between">
          <span className="text-xs bg-emerald-100 text-emerald-900 font-bold px-2.5 py-0.5 rounded uppercase">
            Vidarbha Livestock Tag QR
          </span>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* QR Box */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 inline-block shadow-inner">
          <svg viewBox={`0 0 ${size} ${size}`} className="w-48 h-48 mx-auto">
            {cells.map((row, r) =>
              row.map((active, c) => (
                active && (
                  <rect
                    key={`${r}-${c}`}
                    x={c}
                    y={r}
                    width="1"
                    height="1"
                    fill="#064e3b"
                  />
                )
              ))
            )}
          </svg>
        </div>

        <div>
          <h3 className="font-extrabold text-slate-900 text-base">{title}</h3>
          <span className="font-mono text-xs bg-slate-100 text-emerald-900 px-2 py-0.5 rounded font-bold mt-1 inline-block border border-slate-200">
            {id}
          </span>
          <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
        </div>

        <div className="pt-2 flex space-x-2">
          <button
            onClick={handlePrint}
            className="flex-1 bg-emerald-700 hover:bg-emerald-600 text-white py-2 rounded-xl text-xs font-bold shadow flex items-center justify-center space-x-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Tag</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

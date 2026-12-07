import { Box, FileJson, FileSpreadsheet, Image as ImageIcon, Info, X } from 'lucide-react';
import React, { useState } from 'react';
import {
  downloadArrayBufferGLB,
  exportComponentDimensionsCSV,
  exportConfigurationJSON,
  exportDataUrlPNG,
  exportSelectedComponentJSON,
  Phase1ExportPayload,
} from '../utils/exportUtils';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  payload: Phase1ExportPayload;
  onCaptureViewportPng: () => string | null;
  onExportGLB: (selectedComponentId?: string | null) => Promise<ArrayBuffer>;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  onClose,
  payload,
  onCaptureViewportPng,
  onExportGLB,
}) => {
  const [exportingGlb, setExportingGlb] = useState(false);
  if (!open) return null;

  const primarySelectedId =
    payload.selectedComponentIds.length === 1 ? payload.selectedComponentIds[0] : null;
  const primarySelectedComp = primarySelectedId
    ? payload.model.components[primarySelectedId]
    : null;

  const handleExportFullGlb = async () => {
    setExportingGlb(true);
    try {
      const buf = await onExportGLB(null);
      downloadArrayBufferGLB(buf, `${payload.aircraft.id}_wing_assembly.glb`);
    } finally {
      setExportingGlb(false);
    }
  };

  const handleExportSelectedGlb = async () => {
    if (!primarySelectedId) return;
    setExportingGlb(true);
    try {
      const buf = await onExportGLB(primarySelectedId);
      downloadArrayBufferGLB(buf, `${payload.aircraft.id}_${primarySelectedId}.glb`);
    } finally {
      setExportingGlb(false);
    }
  };

  const handleExport3DPng = () => {
    const url = onCaptureViewportPng();
    if (url) {
      exportDataUrlPNG(url, `${payload.aircraft.id}_3d_wing_cad.png`);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg bg-[#0F1521] border border-slate-700 rounded-lg shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
          <h2 id="export-modal-title" className="font-display text-sm font-bold text-slate-100">
            Export Phase 1 CAD Geometry &amp; Data
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="bg-sky-950/35 border border-sky-700/45 rounded p-3 flex items-start gap-2.5 text-sky-200">
            <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong>Phase 1 CAD Geometry Export:</strong> Includes full parametric wing-box configuration, component dimensions schedule, and binary glTF (.glb) 3D meshes with Phase 2 structural mesh tags.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={exportingGlb}
              onClick={handleExportFullGlb}
              className="flex items-center gap-2.5 p-3 rounded border border-sky-600/60 bg-sky-950/40 hover:bg-sky-900/50 text-left cursor-pointer"
            >
              <Box className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-semibold text-slate-100">
                  {exportingGlb ? 'Exporting GLB...' : 'Full Wing 3D (.glb)'}
                </div>
                <div className="text-[11px] text-slate-400">Binary glTF assembly mesh</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => exportComponentDimensionsCSV(payload)}
              className="flex items-center gap-2.5 p-3 rounded border border-slate-700 bg-[#151C28] hover:border-slate-500 text-left cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-semibold text-slate-100">Component Dimensions (CSV)</div>
                <div className="text-[11px] text-slate-400">
                  {payload.model.orderedComponentIds.length} CAD components &amp; tags
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => exportConfigurationJSON(payload)}
              className="flex items-center gap-2.5 p-3 rounded border border-slate-700 bg-[#151C28] hover:border-slate-500 text-left cursor-pointer"
            >
              <FileJson className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-semibold text-slate-100">Wing Parameters (JSON)</div>
                <div className="text-[11px] text-slate-400">Planform, spars, ribs, stringers</div>
              </div>
            </button>

            <button
              type="button"
              onClick={handleExport3DPng}
              className="flex items-center gap-2.5 p-3 rounded border border-slate-700 bg-[#151C28] hover:border-slate-500 text-left cursor-pointer"
            >
              <ImageIcon className="w-4 h-4 text-indigo-400 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-semibold text-slate-100">3D Viewport Snapshot (PNG)</div>
                <div className="text-[11px] text-slate-400">Current Three.js camera view</div>
              </div>
            </button>
          </div>

          {primarySelectedComp && (
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="text-[11px] text-slate-300 font-medium">
                Selected Component: <span className="text-sky-300">{primarySelectedComp.name}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={exportingGlb}
                  onClick={handleExportSelectedGlb}
                  className="py-2 px-3 rounded border border-slate-700 bg-[#151C28] hover:border-sky-500 text-slate-200 font-medium cursor-pointer"
                >
                  Export Selected (.glb)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    exportSelectedComponentJSON(primarySelectedComp, payload.aircraft.id)
                  }
                  className="py-2 px-3 rounded border border-slate-700 bg-[#151C28] hover:border-sky-500 text-slate-200 font-medium cursor-pointer"
                >
                  Export Selected (.json)
                </button>
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Owner &amp; Developer</span>
            <span className="text-slate-200 font-medium">Eng. Yosef Hosny Saad</span>
          </div>
        </div>
      </div>
    </div>
  );
};

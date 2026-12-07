import {
  AircraftWingSpec,
  ComponentOverride,
  ParametricWingConfig,
  RibDesignParams,
  SkinStringerParams,
  SparDesignParams,
  StructuralComponentMetadata,
  UnitSystem,
  WingGeometryModel,
  WingGeometryParams,
} from '../types/engineering';

export interface Phase1ExportPayload {
  aircraft: AircraftWingSpec;
  geometry: WingGeometryParams;
  spar: SparDesignParams;
  rib: RibDesignParams;
  skinStringer: SkinStringerParams;
  overrides: Record<string, ComponentOverride>;
  model: WingGeometryModel;
  unitSystem: UnitSystem;
  selectedComponentIds: string[];
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportConfigurationJSON(payload: Phase1ExportPayload) {
  const out: ParametricWingConfig & {
    exportedAt: string;
    phase: string;
    owner: string;
    developer: string;
    aircraftDesignation: string;
    planformSummary: {
      semiSpanM: number;
      exposedSemiSpanM: number;
      taperRatio: number;
      aspectRatio: number;
      meanAerodynamicChordM: number;
      ribCount: number;
      componentCount: number;
    };
  } = {
    exportedAt: new Date().toISOString(),
    phase: 'Phase 1 - Parametric Wing Box Geometry & 3D Structural Modeling',
    owner: 'Eng. Yosef Hosny Saad',
    developer: 'Eng. Yosef Hosny Saad',
    aircraftId: payload.aircraft.id,
    aircraftDesignation: payload.aircraft.designation,
    geometry: payload.geometry,
    spar: payload.spar,
    rib: payload.rib,
    skinStringer: payload.skinStringer,
    overrides: payload.overrides,
    planformSummary: {
      semiSpanM: payload.model.semiSpanM,
      exposedSemiSpanM: payload.model.exposedSemiSpanM,
      taperRatio: payload.model.taperRatio,
      aspectRatio: payload.model.aspectRatio,
      meanAerodynamicChordM: payload.model.meanAerodynamicChordM,
      ribCount: payload.model.ribs.length,
      componentCount: payload.model.orderedComponentIds.length,
    },
  };

  const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
  triggerBlobDownload(blob, `${payload.aircraft.id}_wing_geometry_config.json`);
}

export function exportSelectedComponentJSON(
  component: StructuralComponentMetadata,
  aircraftId: string
) {
  const out = {
    exportedAt: new Date().toISOString(),
    phase: 'Phase 1 - Component Metadata Export',
    owner: 'Eng. Yosef Hosny Saad',
    aircraftId,
    component,
  };
  const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
  triggerBlobDownload(blob, `${aircraftId}_${component.id}_metadata.json`);
}

export function exportComponentDimensionsCSV(payload: Phase1ExportPayload) {
  const headers = [
    'component_id',
    'parent_id',
    'name',
    'component_type',
    'category',
    'material_ref',
    'start_eta',
    'end_eta',
    'y_start_m',
    'y_end_m',
    'thickness_mm',
    'length_m',
    'height_m',
    'width_m',
    'chord_m',
    'box_width_m',
    'hole_diameter_m',
    'visible',
    'phase2_mesh_region_tag',
  ];

  const rows = payload.model.orderedComponentIds.map((id) => {
    const c = payload.model.components[id];
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    return [
      esc(c.id),
      esc(c.parentId ?? ''),
      esc(c.name),
      esc(c.componentType),
      esc(c.category),
      esc(c.materialRef),
      c.spanwiseLocation.startEta.toFixed(4),
      c.spanwiseLocation.endEta.toFixed(4),
      c.spanwiseLocation.yStartM.toFixed(4),
      c.spanwiseLocation.yEndM.toFixed(4),
      c.thicknessMm !== null ? c.thicknessMm.toFixed(2) : '',
      c.dimensions.lengthM !== undefined ? c.dimensions.lengthM.toFixed(4) : '',
      c.dimensions.heightM !== undefined ? c.dimensions.heightM.toFixed(4) : '',
      c.dimensions.widthM !== undefined ? c.dimensions.widthM.toFixed(4) : '',
      c.dimensions.chordM !== undefined ? c.dimensions.chordM.toFixed(4) : '',
      c.dimensions.boxWidthM !== undefined ? c.dimensions.boxWidthM.toFixed(4) : '',
      c.dimensions.holeDiameterM !== undefined ? c.dimensions.holeDiameterM.toFixed(4) : '',
      String(c.visible),
      esc(c.futurePhase2Ready.meshRegionTag),
    ].join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  triggerBlobDownload(blob, `${payload.aircraft.id}_wing_components_dimensions.csv`);
}

export function downloadArrayBufferGLB(buffer: ArrayBuffer, filename: string) {
  const blob = new Blob([buffer], { type: 'model/gltf-binary' });
  triggerBlobDownload(blob, filename);
}

export function exportDataUrlPNG(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

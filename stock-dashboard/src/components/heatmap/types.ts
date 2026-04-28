export interface HeatmapLeafData {
  name: string;
  symbol: string;
  value: number;
  price: number;
  changePercent: number;
  marketCap: number;
  sector: string;
  logoUrl?: string;
  logoUrls?: string[];
}

export interface HeatmapSectorData {
  name: string;
  children: HeatmapLeafData[];
}

export interface HeatmapRootData {
  name: string;
  children: HeatmapSectorData[];
}

export interface HeatmapFlatRootData {
  name: string;
  children: HeatmapLeafData[];
}

export type HeatmapHierarchyData = HeatmapRootData | HeatmapFlatRootData;

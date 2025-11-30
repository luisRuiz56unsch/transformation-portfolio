export enum ProjectStatus {
  PLANNED = 'Planificado',
  IN_PROGRESS = 'En Ejecución',
  DELAYED = 'Retrasado',
  COMPLETED = 'Completado',
  ON_HOLD = 'En Pausa'
}

export enum StrategicObjective {
  OTD2 = 'OTD2 - Cultura y Talento',
  OTD3 = 'OTD3 - Servicios Digitales',
  OTD4 = 'OTD4 - Seguridad',
  OTD5 = 'OTD5 - Tecnología'
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  progress: number; // 0 to 100
  budget: number;
  spent: number;
  manager: string;
  startDate: string;
  endDate: string;
  objective: StrategicObjective;
  risks: string[];
  kpis: string[];
}

export interface AIRiskAnalysis {
  riskLevel: 'Low' | 'Medium' | 'High';
  summary: string;
  mitigationStrategies: string[];
}
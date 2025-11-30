import { Project, ProjectStatus, StrategicObjective } from './types';

export const APP_NAME = "SEDA Digital";
export const COMPANY_NAME = "SEDA Ayacucho";

export const STRATEGIC_OBJECTIVES_DETAILS: Record<StrategicObjective, string> = {
  [StrategicObjective.OTD2]: "Constituir funcionarios digitales sostenidos por una cultura digital empresarial impulsada por la alta dirección.",
  [StrategicObjective.OTD3]: "Consolidar, ampliar y mejorar los servicios digitales actuales buscando otorgar un mayor valor al usuario y cliente aplicando el enfoque UX/UI.",
  [StrategicObjective.OTD4]: "Brindar confianza digital garantizando la seguridad de los activos digitales de SEDA AYACUCHO S.A., así como también a los bancos de datos de carácter personal.",
  [StrategicObjective.OTD5]: "Fortalecer las tecnologías digitales a fin de asegurar la sostenibilidad de los procesos y servicios."
};

export const MOCK_PROJECTS: Project[] = [
  {
    id: '1',
    name: 'Implementación de Telemetría SCADA - Fase 2',
    description: 'Expansión del sistema de monitoreo y control a distancia para las estaciones de bombeo de la zona norte de Ayacucho.',
    status: ProjectStatus.IN_PROGRESS,
    progress: 65,
    budget: 450000,
    spent: 290000,
    manager: 'Ing. Carlos Quispe',
    startDate: '2023-06-01',
    endDate: '2024-03-30',
    objective: StrategicObjective.OTD5,
    risks: ['Retrasos en la importación de sensores', 'Conectividad intermitente en zonas altas'],
    kpis: ['% Cobertura de monitoreo', 'Tiempo de respuesta ante fallas']
  },
  {
    id: '2',
    name: 'Oficina Virtual: Portal del Usuario v2.0',
    description: 'Desarrollo de nueva plataforma web y móvil para pagos en línea, reclamos y seguimiento de consumos en tiempo real.',
    status: ProjectStatus.IN_PROGRESS,
    progress: 40,
    budget: 120000,
    spent: 45000,
    manager: 'Lic. Ana Morales',
    startDate: '2023-09-15',
    endDate: '2024-05-15',
    objective: StrategicObjective.OTD3,
    risks: ['Adopción digital baja por parte del usuario adulto mayor'],
    kpis: ['% Usuarios registrados', '% Pagos digitales vs presenciales']
  },
  {
    id: '3',
    name: 'Migración a ERP Cloud',
    description: 'Modernización de los sistemas administrativos y financieros migrando de servidores on-premise a una solución en la nube.',
    status: ProjectStatus.DELAYED,
    progress: 25,
    budget: 300000,
    spent: 90000,
    manager: 'Ing. Roberto Huaman',
    startDate: '2023-08-01',
    endDate: '2024-08-01',
    objective: StrategicObjective.OTD5,
    risks: ['Resistencia al cambio organizacional', 'Integridad de datos en la migración'],
    kpis: ['Tiempo de cierre contable', 'Reducción de costos de mantenimiento IT']
  },
  {
    id: '4',
    name: 'Sistema de Ciberseguridad Perimetral',
    description: 'Implementación de firewall de nueva generación y políticas Zero Trust para proteger los activos críticos de la empresa.',
    status: ProjectStatus.PLANNED,
    progress: 0,
    budget: 80000,
    spent: 0,
    manager: 'Ing. Elena Solis',
    startDate: '2024-04-01',
    endDate: '2024-10-01',
    objective: StrategicObjective.OTD4,
    risks: ['Complejidad en la configuración', 'Falsos positivos bloqueando operaciones'],
    kpis: ['% Incidentes de seguridad bloqueados', 'Tiempo de detección de amenazas']
  },
  {
    id: '5',
    name: 'Capacitación en Cultura Digital',
    description: 'Programa de formación para funcionarios y operarios en herramientas digitales y metodologías ágiles.',
    status: ProjectStatus.COMPLETED,
    progress: 100,
    budget: 50000,
    spent: 48000,
    manager: 'Lic. Luis Torres',
    startDate: '2023-01-10',
    endDate: '2023-11-20',
    objective: StrategicObjective.OTD2,
    risks: [],
    kpis: ['% Personal capacitado', 'Nivel de adopción de herramientas colaborativas']
  }
];
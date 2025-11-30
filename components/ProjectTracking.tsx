import React from 'react';
import { useProjects } from '../context/ProjectContext';
import { Calendar, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { ProjectStatus } from '../types';

const ProjectTracking: React.FC = () => {
  const { projects } = useProjects();

  // Sort by end date to show upcoming deadlines
  const sortedProjects = [...projects].sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime());

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusColor = (status: ProjectStatus) => {
    switch (status) {
      case ProjectStatus.IN_PROGRESS: return 'bg-cyan-500';
      case ProjectStatus.COMPLETED: return 'bg-emerald-500';
      case ProjectStatus.DELAYED: return 'bg-red-500';
      case ProjectStatus.PLANNED: return 'bg-slate-400';
      default: return 'bg-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Seguimiento y Cronograma</h2>
        <p className="text-slate-500">Línea de tiempo y próximos hitos del portafolio.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Timeline View */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
           <div className="p-6 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                 <Calendar className="text-cyan-600" size={20} /> Línea de Tiempo
              </h3>
           </div>
           
           <div className="p-6 space-y-8">
              {sortedProjects.map((project, idx) => {
                 const daysLeft = getDaysRemaining(project.endDate);
                 const isDelayed = daysLeft < 0 && project.status !== ProjectStatus.COMPLETED;
                 
                 return (
                    <div key={project.id} className="relative pl-8 border-l-2 border-slate-100 last:border-0 pb-2">
                       <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-white shadow-sm ${getStatusColor(project.status)}`}></div>
                       
                       <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2">
                          <h4 className="font-bold text-slate-700">{project.name}</h4>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded ${isDelayed ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
                             {isDelayed ? `Vencido por ${Math.abs(daysLeft)} días` : daysLeft > 0 ? `${daysLeft} días restantes` : 'Finalizado'}
                          </span>
                       </div>

                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-500 mb-3">
                          <div>Inicio: {new Date(project.startDate).toLocaleDateString()}</div>
                          <div>Fin: {new Date(project.endDate).toLocaleDateString()}</div>
                       </div>

                       {/* Progress Bar with Milestones markers visual trick */}
                       <div className="relative pt-1">
                          <div className="flex mb-2 items-center justify-between">
                             <div className="text-xs font-semibold inline-block text-cyan-600">
                                {project.progress}% Completado
                             </div>
                             <div className="text-xs text-slate-500 font-semibold inline-block">
                                Presupuesto: ${(project.spent / project.budget * 100).toFixed(0)}%
                             </div>
                          </div>
                          <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-slate-100">
                             <div style={{ width: `${project.progress}%` }} className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${getStatusColor(project.status)}`}></div>
                          </div>
                       </div>
                    </div>
                 );
              })}
           </div>
        </div>

        {/* Alerts & Next Steps */}
        <div className="space-y-6">
           <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                 <Clock size={20} className="text-cyan-600" /> Próximas Entregas
              </h3>
              <div className="space-y-4">
                 {sortedProjects
                    .filter(p => p.status === ProjectStatus.IN_PROGRESS)
                    .slice(0, 4)
                    .map(p => (
                       <div key={p.id} className="flex gap-3 items-start border-b border-slate-50 pb-3 last:border-0">
                          <div className="bg-cyan-50 text-cyan-700 font-bold rounded-lg p-2 text-center min-w-[50px]">
                             <div className="text-xs uppercase">{new Date(p.endDate).toLocaleString('default', { month: 'short' })}</div>
                             <div className="text-lg leading-none">{new Date(p.endDate).getDate()}</div>
                          </div>
                          <div>
                             <div className="text-sm font-semibold text-slate-700 line-clamp-1">{p.name}</div>
                             <div className="text-xs text-slate-500 mt-1">{p.manager}</div>
                          </div>
                       </div>
                    ))}
              </div>
           </div>

           <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                 <AlertTriangle size={20} className="text-amber-500" /> Riesgos Activos
              </h3>
              <ul className="space-y-3">
                 {projects
                    .filter(p => p.risks.length > 0 && p.status !== ProjectStatus.COMPLETED)
                    .slice(0, 5)
                    .flatMap(p => p.risks.map(r => ({ risk: r, project: p.name })))
                    .slice(0, 4)
                    .map((item, idx) => (
                       <li key={idx} className="text-sm bg-amber-50 border border-amber-100 p-3 rounded-lg text-amber-800">
                          <span className="font-semibold block mb-1 text-xs text-amber-600/70">{item.project}</span>
                          {item.risk}
                       </li>
                    ))}
                  {projects.filter(p => p.risks.length > 0).length === 0 && (
                     <li className="text-slate-400 text-sm italic">No hay riesgos activos reportados.</li>
                  )}
              </ul>
           </div>
        </div>

      </div>
    </div>
  );
};

export default ProjectTracking;
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Filter, ChevronRight, AlertCircle, Pencil, Trash2, Eye } from 'lucide-react';
import { ProjectStatus, StrategicObjective } from '../types';
import { useProjects } from '../context/ProjectContext';

const statusColors = {
  [ProjectStatus.PLANNED]: 'bg-slate-100 text-slate-600 border-slate-200',
  [ProjectStatus.IN_PROGRESS]: 'bg-cyan-50 text-cyan-600 border-cyan-200',
  [ProjectStatus.DELAYED]: 'bg-red-50 text-red-600 border-red-200',
  [ProjectStatus.COMPLETED]: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  [ProjectStatus.ON_HOLD]: 'bg-amber-50 text-amber-600 border-amber-200',
};

const ProjectList: React.FC = () => {
  const { projects, deleteProject } = useProjects();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterObjective, setFilterObjective] = useState<string>('ALL');

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          project.manager.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || project.status === filterStatus;
    const matchesObjective = filterObjective === 'ALL' || project.objective === filterObjective;
    return matchesSearch && matchesStatus && matchesObjective;
  });

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar el proyecto "${name}"?\nEsta acción no se puede deshacer.`)) {
      deleteProject(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Portafolio de Proyectos</h2>
          <p className="text-slate-500">Gestión de iniciativas de Transformación Digital.</p>
        </div>
        <Link 
          to="/projects/new" 
          className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-xl font-medium transition-colors text-center shadow-lg shadow-cyan-900/10"
        >
          + Nuevo Proyecto
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Buscar por nombre o gerente..." 
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-700"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex items-center gap-2">
            <Filter className="text-slate-400" size={20} />
            <select 
              className="px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-700 bg-white min-w-[180px]"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="ALL">Todos los Estados</option>
              {Object.values(ProjectStatus).map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="text-slate-400" size={20} />
            <select 
              className="px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-700 bg-white min-w-[200px]"
              value={filterObjective}
              onChange={(e) => setFilterObjective(e.target.value)}
            >
              <option value="ALL">Todos los Objetivos (OTD)</option>
              {Object.values(StrategicObjective).map(obj => (
                <option key={obj} value={obj}>{obj}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Project Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filteredProjects.map((project) => (
          <div key={project.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            {/* Status Stripe */}
            <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${project.status === ProjectStatus.DELAYED ? 'bg-red-500' : project.status === ProjectStatus.IN_PROGRESS ? 'bg-cyan-500' : 'bg-slate-300'}`} />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pl-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColors[project.status]}`}>
                    {project.status}
                  </span>
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">{project.objective}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-1 group-hover:text-cyan-600 transition-colors">
                  {project.name}
                </h3>
                <p className="text-sm text-slate-500 line-clamp-1">{project.description}</p>
                
                <div className="flex items-center gap-6 mt-4 flex-wrap">
                  <div>
                    <span className="text-xs text-slate-400 block">Gerente</span>
                    <span className="text-sm font-medium text-slate-700">{project.manager}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">Presupuesto</span>
                    <span className="text-sm font-medium text-slate-700">${project.budget.toLocaleString()}</span>
                  </div>
                   <div>
                    <span className="text-xs text-slate-400 block">Fecha Fin</span>
                    <span className="text-sm font-medium text-slate-700">{new Date(project.endDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-4 min-w-[200px]">
                <div className="w-full text-right">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-500">Progreso</span>
                    <span className="font-bold text-slate-700">{project.progress}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${project.progress === 100 ? 'bg-emerald-500' : 'bg-cyan-500'}`} 
                      style={{ width: `${project.progress}%` }} 
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link 
                    to={`/projects/${project.id}`}
                    className="p-2 text-slate-500 hover:text-cyan-600 hover:bg-cyan-50 rounded-lg transition-colors"
                    title="Ver Detalles"
                  >
                    <Eye size={18} />
                  </Link>
                  <button 
                    onClick={() => navigate(`/projects/edit/${project.id}`)}
                    className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Editar"
                  >
                    <Pencil size={18} />
                  </button>
                  <button 
                    onClick={() => handleDelete(project.id, project.name)}
                    className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredProjects.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-100 border-dashed">
            <p className="text-slate-400">No se encontraron proyectos con los filtros actuales.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectList;
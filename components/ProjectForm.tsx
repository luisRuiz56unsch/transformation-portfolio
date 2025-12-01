import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Plus, X, Info } from 'lucide-react';
import { ProjectStatus, StrategicObjective, Project } from '../types';
import { useProjects } from '../context/ProjectContext';
import { STRATEGIC_OBJECTIVES_DETAILS } from '../constants';

const ProjectForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { addProject, getProject, updateProject } = useProjects();
  
  const [formData, setFormData] = useState<Partial<Project>>({
    name: '',
    description: '',
    manager: '',
    budget: 0,
    spent: 0,
    progress: 0,
    status: ProjectStatus.PLANNED,
    objective: StrategicObjective.OTD5,
    risks: [],
    kpis: []
  });

  const [riskInput, setRiskInput] = useState('');
  const [kpiInput, setKpiInput] = useState('');

  // Load project data if editing
  useEffect(() => {
    if (id) {
      const existingProject = getProject(id);
      if (existingProject) {
        setFormData(existingProject);
      } else {
        navigate('/projects'); // Redirect if ID not found
      }
    }
  }, [id, getProject, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'budget' || name === 'progress' || name === 'spent' ? Number(value) : value
    }));
  };

  const handleAddItem = (type: 'risks' | 'kpis', value: string, setter: (val: string) => void) => {
    if (!value.trim()) return;
    setFormData(prev => ({
      ...prev,
      [type]: [...(prev[type] || []), value.trim()]
    }));
    setter('');
  };

  const handleRemoveItem = (type: 'risks' | 'kpis', index: number) => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type]?.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (id) {
      // Update existing
      updateProject(formData as Project);
    } else {
      // Create new
      const newProject: Project = {
        ...formData as Project,
        id: Date.now().toString(),
        startDate: formData.startDate || new Date().toISOString().split('T')[0],
        endDate: formData.endDate || new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
      };
      addProject(newProject);
    }
    
    navigate('/projects');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="text-slate-500 hover:text-cyan-600 transition-colors">
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{id ? 'Editar Proyecto' : 'Nuevo Proyecto'}</h1>
          <p className="text-slate-500">{id ? 'Actualizar información del proyecto' : 'Registrar iniciativa de Transformación Digital'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 space-y-8">
          
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Nombre del Proyecto</label>
              <input 
                required
                type="text" 
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                placeholder="Ej. Implementación de Ciberseguridad"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
              <textarea 
                required
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                placeholder="Describe el alcance y objetivos..."
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Objetivo Estratégico (OTD)</label>
              <select 
                name="objective"
                value={formData.objective}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-white"
              >
                {Object.values(StrategicObjective).map(obj => (
                  <option key={obj} value={obj}>{obj}</option>
                ))}
              </select>
              {formData.objective && (
                <div className="mt-2 flex gap-2 items-start bg-blue-50 p-3 rounded-lg text-sm text-blue-700 border border-blue-100">
                  <Info size={16} className="mt-0.5 flex-shrink-0" />
                  <p>{STRATEGIC_OBJECTIVES_DETAILS[formData.objective as StrategicObjective]}</p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Gerente de Proyecto</label>
              <input 
                required
                type="text" 
                name="manager"
                value={formData.manager}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                placeholder="Nombre del responsable"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Presupuesto (S/.)</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-slate-400">$</span>
                <input 
                  required
                  type="number" 
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  min="0"
                  className="w-full pl-8 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>

             <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Gastado (S/.)</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-slate-400">$</span>
                <input 
                  type="number" 
                  name="spent"
                  value={formData.spent}
                  onChange={handleChange}
                  min="0"
                  className="w-full pl-8 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Estado Actual</label>
              <select 
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-white"
              >
                {Object.values(ProjectStatus).map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>

             <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Progreso (%)</label>
              <input 
                type="number" 
                name="progress"
                value={formData.progress}
                onChange={handleChange}
                min="0"
                max="100"
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Fecha Inicio</label>
              <input 
                type="date" 
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Fecha Fin Estimada</label>
              <input 
                type="date" 
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Risks & KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Riesgos Identificados</label>
              <div className="flex gap-2 mb-3">
                <input 
                  type="text" 
                  value={riskInput}
                  onChange={(e) => setRiskInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddItem('risks', riskInput, setRiskInput))}
                  className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                  placeholder="Agregar riesgo..."
                />
                <button 
                  type="button"
                  onClick={() => handleAddItem('risks', riskInput, setRiskInput)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-2 rounded-lg transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>
              <ul className="space-y-2">
                {formData.risks?.map((risk, idx) => (
                  <li key={idx} className="flex justify-between items-start bg-amber-50 text-amber-800 px-3 py-2 rounded-lg text-sm">
                    <span>{risk}</span>
                    <button type="button" onClick={() => handleRemoveItem('risks', idx)} className="text-amber-600 hover:text-amber-900 ml-2">
                      <X size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">KPIs de Éxito</label>
              <div className="flex gap-2 mb-3">
                <input 
                  type="text" 
                  value={kpiInput}
                  onChange={(e) => setKpiInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddItem('kpis', kpiInput, setKpiInput))}
                  className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                  placeholder="Agregar KPI..."
                />
                <button 
                  type="button"
                  onClick={() => handleAddItem('kpis', kpiInput, setKpiInput)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-2 rounded-lg transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>
              <ul className="space-y-2">
                {formData.kpis?.map((kpi, idx) => (
                  <li key={idx} className="flex justify-between items-start bg-cyan-50 text-cyan-800 px-3 py-2 rounded-lg text-sm">
                    <span>{kpi}</span>
                    <button type="button" onClick={() => handleRemoveItem('kpis', idx)} className="text-cyan-600 hover:text-cyan-900 ml-2">
                      <X size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>
        
        <div className="bg-slate-50 px-8 py-4 flex justify-end gap-4 border-t border-slate-100">
          <button 
            type="button" 
            onClick={() => navigate('/projects')}
            className="px-6 py-2 rounded-xl text-slate-600 hover:bg-slate-200 font-medium transition-colors"
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            className="px-6 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-medium shadow-sm shadow-cyan-200 flex items-center gap-2 transition-colors"
          >
            <Save size={18} /> {id ? 'Actualizar Proyecto' : 'Guardar Proyecto'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProjectForm;
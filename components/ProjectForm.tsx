import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, Save, Plus, X, Info, Layout, 
  Calendar, DollarSign, Target, AlertTriangle, User 
} from 'lucide-react';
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
        navigate('/projects');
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
      updateProject(formData as Project);
    } else {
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

  // Helper for Section Headers
  const SectionHeader = ({ icon: Icon, title }: { icon: any, title: string }) => (
    <div className="flex items-center gap-2 mb-6 pb-2 border-b border-slate-100">
      <div className="bg-cyan-100 p-1.5 rounded-lg text-cyan-700">
        <Icon size={18} />
      </div>
      <h3 className="text-lg font-bold text-slate-800">{title}</h3>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      {/* Header Navigation */}
      <div className="flex items-center gap-4 mb-2">
        <button 
          onClick={() => navigate(-1)} 
          className="bg-white p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-cyan-600 hover:border-cyan-200 transition-all shadow-sm"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{id ? 'Editar Proyecto' : 'Nuevo Proyecto'}</h1>
          <p className="text-slate-500 text-sm">{id ? 'Actualizando información registrada' : 'Registrar nueva iniciativa estratégica'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* General Information Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <SectionHeader icon={Layout} title="Información General" />
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nombre del Proyecto</label>
                <input 
                  required
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
                  placeholder="Ej. Implementación de Telemetría SCADA"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Descripción Detallada</label>
                <textarea 
                  required
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all resize-none"
                  placeholder="Describe el alcance, objetivos y justificación..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Objetivo Estratégico (OTD)</label>
                <div className="space-y-3">
                  <select 
                    name="objective"
                    value={formData.objective}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
                  >
                    {Object.values(StrategicObjective).map(obj => (
                      <option key={obj} value={obj}>{obj}</option>
                    ))}
                  </select>
                  
                  {formData.objective && (
                    <div className="flex gap-3 items-start bg-cyan-50 p-4 rounded-xl border border-cyan-100">
                      <Info size={20} className="text-cyan-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="text-xs font-bold text-cyan-700 uppercase block mb-1">Definición Estratégica</span>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {STRATEGIC_OBJECTIVES_DETAILS[formData.objective as StrategicObjective]}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* KPIs & Risks Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <SectionHeader icon={Target} title="Estrategia y Riesgos" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* KPIs */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Indicadores (KPIs)</label>
                <div className="flex gap-2 mb-3">
                  <input 
                    type="text" 
                    value={kpiInput}
                    onChange={(e) => setKpiInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddItem('kpis', kpiInput, setKpiInput))}
                    className="flex-1 px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-cyan-500 text-sm"
                    placeholder="Nuevo KPI..."
                  />
                  <button 
                    type="button"
                    onClick={() => handleAddItem('kpis', kpiInput, setKpiInput)}
                    className="bg-cyan-100 hover:bg-cyan-200 text-cyan-700 p-2.5 rounded-xl transition-colors"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {formData.kpis?.map((kpi, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm shadow-sm">
                      <span className="text-slate-600">{kpi}</span>
                      <button type="button" onClick={() => handleRemoveItem('kpis', idx)} className="text-slate-400 hover:text-red-500 transition-colors">
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                  {(!formData.kpis || formData.kpis.length === 0) && (
                    <p className="text-xs text-slate-400 italic text-center py-2">Sin KPIs definidos</p>
                  )}
                </div>
              </div>

              {/* Risks */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Riesgos</label>
                <div className="flex gap-2 mb-3">
                  <input 
                    type="text" 
                    value={riskInput}
                    onChange={(e) => setRiskInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddItem('risks', riskInput, setRiskInput))}
                    className="flex-1 px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 text-sm"
                    placeholder="Nuevo riesgo..."
                  />
                  <button 
                    type="button"
                    onClick={() => handleAddItem('risks', riskInput, setRiskInput)}
                    className="bg-amber-100 hover:bg-amber-200 text-amber-700 p-2.5 rounded-xl transition-colors"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {formData.risks?.map((risk, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-amber-50 border border-amber-100 px-3 py-2 rounded-lg text-sm">
                      <div className="flex items-center gap-2">
                         <AlertTriangle size={14} className="text-amber-500" />
                         <span className="text-amber-900">{risk}</span>
                      </div>
                      <button type="button" onClick={() => handleRemoveItem('risks', idx)} className="text-amber-400 hover:text-amber-700 transition-colors">
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                  {(!formData.risks || formData.risks.length === 0) && (
                    <p className="text-xs text-slate-400 italic text-center py-2">Sin riesgos identificados</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          
          {/* Status & Dates Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <SectionHeader icon={Calendar} title="Planificación" />
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Estado</label>
                <select 
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-cyan-500 text-sm font-medium"
                >
                  {Object.values(ProjectStatus).map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Progreso ({formData.progress}%)</label>
                <input 
                  type="range" 
                  name="progress"
                  value={formData.progress}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                 <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Inicio</label>
                    <input 
                      type="date" 
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
                    />
                 </div>
                 <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Fin Estimado</label>
                    <input 
                      type="date" 
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
                    />
                 </div>
              </div>
            </div>
          </div>

          {/* Financials & People Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <SectionHeader icon={DollarSign} title="Recursos" />
            
            <div className="space-y-4">
               <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Gerente / Responsable</label>
                  <div className="relative">
                     <User className="absolute left-3 top-2.5 text-slate-400" size={18} />
                     <input 
                        required
                        type="text" 
                        name="manager"
                        value={formData.manager}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-cyan-500 transition-all text-sm"
                        placeholder="Nombre del responsable"
                     />
                  </div>
               </div>

               <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Presupuesto (S/.)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-500 font-bold">$</span>
                    <input 
                      required
                      type="number" 
                      name="budget"
                      value={formData.budget}
                      onChange={handleChange}
                      min="0"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-cyan-500 text-sm font-medium"
                    />
                  </div>
               </div>

               <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Ejecutado (S/.)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-500 font-bold">$</span>
                    <input 
                      type="number" 
                      name="spent"
                      value={formData.spent}
                      onChange={handleChange}
                      min="0"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-cyan-500 text-sm font-medium"
                    />
                  </div>
               </div>
               
               <div className="pt-2 border-t border-slate-100">
                  <div className="flex justify-between text-sm">
                     <span className="text-slate-500">Saldo:</span>
                     <span className={`font-bold ${(formData.budget || 0) - (formData.spent || 0) < 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                        ${((formData.budget || 0) - (formData.spent || 0)).toLocaleString()}
                     </span>
                  </div>
               </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
             <button 
               type="button" 
               onClick={() => navigate('/projects')}
               className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
             >
               Cancelar
             </button>
             <button 
               type="submit" 
               className="flex-1 py-3 rounded-xl bg-cyan-600 text-white font-semibold hover:bg-cyan-700 shadow-lg shadow-cyan-200 transition-all flex items-center justify-center gap-2"
             >
               <Save size={20} />
               Guardar
             </button>
          </div>

        </div>
      </form>
    </div>
  );
};

export default ProjectForm;
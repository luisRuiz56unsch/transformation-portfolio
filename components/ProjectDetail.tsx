import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, Calendar, User, DollarSign, Target, 
  BrainCircuit, Send, Sparkles, AlertTriangle, CheckSquare, Info 
} from 'lucide-react';
import { AIRiskAnalysis, StrategicObjective } from '../types';
import { analyzeProjectRisks, chatWithProjectAssistant } from '../services/geminiService';
import { useProjects } from '../context/ProjectContext';
import { STRATEGIC_OBJECTIVES_DETAILS } from '../constants';

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getProject } = useProjects();
  const project = getProject(id || '');

  const [activeTab, setActiveTab] = useState<'overview' | 'ai-assistant'>('overview');
  const [aiAnalysis, setAiAnalysis] = useState<AIRiskAnalysis | null>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  
  // Chat state
  const [chatHistory, setChatHistory] = useState<string[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (project && activeTab === 'overview' && !aiAnalysis) {
      setLoadingAnalysis(true);
      analyzeProjectRisks(project)
        .then(analysis => setAiAnalysis(analysis))
        .finally(() => setLoadingAnalysis(false));
    }
  }, [project, activeTab, aiAnalysis]);

  const handleSendMessage = async () => {
    if (!chatInput.trim() || !project) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, `Usuario: ${userMsg}`]);
    setIsTyping(true);

    const response = await chatWithProjectAssistant(chatHistory, userMsg, project);
    
    setChatHistory(prev => [...prev, `SEDA Bot: ${response}`]);
    setIsTyping(false);
  };

  if (!project) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-100 shadow-sm mt-8">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Proyecto no encontrado</h2>
        <Link to="/projects" className="text-cyan-600 hover:underline">Volver a la lista</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <Link to="/projects" className="inline-flex items-center text-slate-500 hover:text-cyan-600 mb-4 transition-colors">
        <ArrowLeft size={18} className="mr-2" /> Volver al Portafolio
      </Link>

      {/* Header */}
      <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="flex-1">
             <div className="flex items-center gap-3 mb-2 flex-wrap">
                <span className="px-3 py-1 bg-cyan-100 text-cyan-700 rounded-full text-xs font-bold uppercase tracking-wide">
                  {project.status}
                </span>
                <span className="text-slate-500 text-sm bg-slate-100 px-2 py-1 rounded border border-slate-200">{project.objective}</span>
             </div>
            <h1 className="text-3xl font-bold text-slate-800 mb-2">{project.name}</h1>
            <p className="text-slate-600 max-w-3xl mb-4">{project.description}</p>
            
            <div className="flex items-start gap-2 bg-blue-50/50 p-3 rounded-lg border border-blue-100 max-w-2xl">
              <Info size={16} className="text-blue-500 mt-0.5 flex-shrink-0" />
              <div>
                <span className="text-xs font-bold text-blue-700 block uppercase mb-0.5">Objetivo Estratégico</span>
                <p className="text-sm text-slate-600">{STRATEGIC_OBJECTIVES_DETAILS[project.objective]}</p>
              </div>
            </div>
          </div>
          <div className="text-right flex-shrink-0">
             <div className="text-sm text-slate-500 mb-1">Avance General</div>
             <div className="text-3xl font-bold text-cyan-600">{project.progress}%</div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8 pt-8 border-t border-slate-100">
           <div>
              <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
                 <User size={16} /> Gerente
              </div>
              <div className="font-semibold text-slate-700">{project.manager}</div>
           </div>
           <div>
              <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
                 <Calendar size={16} /> Fecha Fin
              </div>
              <div className="font-semibold text-slate-700">{new Date(project.endDate).toLocaleDateString()}</div>
           </div>
           <div>
              <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
                 <DollarSign size={16} /> Presupuesto
              </div>
              <div className="font-semibold text-slate-700">${project.budget.toLocaleString()}</div>
           </div>
           <div>
              <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
                 <DollarSign size={16} /> Ejecutado
              </div>
              <div className="font-semibold text-slate-700">${project.spent.toLocaleString()}</div>
           </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button 
          onClick={() => setActiveTab('overview')}
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeTab === 'overview' ? 'border-cyan-500 text-cyan-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Visión General
        </button>
        <button 
          onClick={() => setActiveTab('ai-assistant')}
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'ai-assistant' ? 'border-violet-500 text-violet-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <Sparkles size={16} /> Asistente IA (Gemini)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'overview' ? (
            <>
               {/* KPIs */}
               <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Target size={20} className="text-cyan-500" /> Indicadores Clave (KPIs)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     {project.kpis && project.kpis.length > 0 ? project.kpis.map((kpi, idx) => (
                        <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
                           <div className="mt-1 w-2 h-2 rounded-full bg-cyan-500 flex-shrink-0" />
                           <span className="text-slate-700 text-sm font-medium">{kpi}</span>
                        </div>
                     )) : (
                        <p className="text-slate-400 text-sm italic col-span-2">No se han registrado KPIs para este proyecto.</p>
                     )}
                  </div>
               </div>

               {/* Risks */}
               <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <AlertTriangle size={20} className="text-amber-500" /> Riesgos Identificados
                  </h3>
                  {project.risks.length > 0 ? (
                    <ul className="space-y-3">
                      {project.risks.map((risk, idx) => (
                        <li key={idx} className="flex items-center gap-3 text-slate-700 bg-amber-50/50 p-3 rounded-lg border border-amber-100">
                          <AlertTriangle size={16} className="text-amber-500 flex-shrink-0" />
                          {risk}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-400 italic">No hay riesgos reportados manualmente.</p>
                  )}
               </div>
            </>
          ) : (
             /* AI Chat Interface */
             <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[600px]">
                <div className="p-4 border-b border-slate-100 bg-violet-50 rounded-t-2xl flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className="bg-violet-500 p-2 rounded-lg text-white">
                         <BrainCircuit size={20} />
                      </div>
                      <div>
                         <h3 className="font-bold text-slate-800">SEDA Bot</h3>
                         <p className="text-xs text-slate-500">Potenciado por Google Gemini 2.5</p>
                      </div>
                   </div>
                   <span className="text-xs bg-white px-2 py-1 rounded border border-violet-100 text-violet-600 hidden sm:inline-block">Contexto Activo: {project.name}</span>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                   {chatHistory.length === 0 && (
                      <div className="text-center text-slate-400 mt-20">
                         <Sparkles className="mx-auto mb-2 text-violet-300" size={40} />
                         <p>Pregúntame sobre el presupuesto, riesgos, o pídeme redactar un informe.</p>
                      </div>
                   )}
                   {chatHistory.map((msg, idx) => {
                      const isBot = msg.startsWith('SEDA Bot:');
                      const content = msg.split(': ')[1];
                      return (
                         <div key={idx} className={`flex ${isBot ? 'justify-start' : 'justify-end'}`}>
                            <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${isBot ? 'bg-slate-100 text-slate-800 rounded-tl-none' : 'bg-violet-600 text-white rounded-tr-none'}`}>
                               <p className="whitespace-pre-wrap">{content}</p>
                            </div>
                         </div>
                      );
                   })}
                   {isTyping && (
                      <div className="flex justify-start">
                         <div className="bg-slate-100 p-3 rounded-2xl rounded-tl-none flex gap-1">
                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75" />
                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150" />
                         </div>
                      </div>
                   )}
                </div>

                <div className="p-4 border-t border-slate-100">
                   <div className="flex gap-2">
                      <input 
                         type="text" 
                         className="flex-1 border border-slate-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500"
                         placeholder="Escribe tu consulta..."
                         value={chatInput}
                         onChange={(e) => setChatInput(e.target.value)}
                         onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      />
                      <button 
                         onClick={handleSendMessage}
                         disabled={isTyping || !chatInput.trim()}
                         className="bg-violet-600 hover:bg-violet-700 text-white p-2 rounded-xl disabled:opacity-50 transition-colors"
                      >
                         <Send size={20} />
                      </button>
                   </div>
                </div>
             </div>
          )}
        </div>

        {/* Sidebar Analysis */}
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
              <Sparkles className="absolute top-4 right-4 text-cyan-400 opacity-20" size={100} />
              <h3 className="font-bold text-lg mb-4 relative z-10">Análisis Inteligente</h3>
              
              {loadingAnalysis ? (
                 <div className="space-y-3 animate-pulse">
                    <div className="h-4 bg-slate-700 rounded w-3/4"></div>
                    <div className="h-4 bg-slate-700 rounded w-1/2"></div>
                    <div className="h-20 bg-slate-700 rounded w-full mt-4"></div>
                 </div>
              ) : aiAnalysis ? (
                 <div className="relative z-10 space-y-5">
                    <div>
                       <span className="text-slate-400 text-xs uppercase tracking-wider block mb-1">Nivel de Riesgo Calculado</span>
                       <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          aiAnalysis.riskLevel === 'High' ? 'bg-red-500/20 text-red-300 border border-red-500/50' : 
                          aiAnalysis.riskLevel === 'Medium' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50' : 
                          'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                       }`}>
                          {aiAnalysis.riskLevel === 'High' ? 'ALTO' : aiAnalysis.riskLevel === 'Medium' ? 'MEDIO' : 'BAJO'}
                       </span>
                    </div>

                    <div>
                       <span className="text-slate-400 text-xs uppercase tracking-wider block mb-1">Resumen Ejecutivo</span>
                       <p className="text-sm text-slate-200 leading-relaxed italic border-l-2 border-cyan-500 pl-3">
                          "{aiAnalysis.summary}"
                       </p>
                    </div>

                    <div>
                       <span className="text-slate-400 text-xs uppercase tracking-wider block mb-2">Estrategias Sugeridas</span>
                       <ul className="space-y-2">
                          {aiAnalysis.mitigationStrategies.map((strat, idx) => (
                             <li key={idx} className="flex gap-2 text-xs text-slate-300">
                                <CheckSquare size={14} className="text-cyan-400 flex-shrink-0 mt-0.5" />
                                {strat}
                             </li>
                          ))}
                       </ul>
                    </div>
                 </div>
              ) : (
                 <p className="text-sm text-slate-400">No se pudo generar el análisis.</p>
              )}
           </div>

           <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
              <h4 className="font-bold text-slate-800 mb-3">Recursos del Proyecto</h4>
              <ul className="space-y-3 text-sm">
                 <li className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors group">
                    <span className="text-slate-600 group-hover:text-cyan-600">Documento de Especificación</span>
                    <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded">PDF</span>
                 </li>
                 <li className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors group">
                    <span className="text-slate-600 group-hover:text-cyan-600">Presupuesto Detallado 2024</span>
                    <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded">XLSX</span>
                 </li>
                 <li className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors group">
                    <span className="text-slate-600 group-hover:text-cyan-600">Cronograma Gantt</span>
                    <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded">MPP</span>
                 </li>
              </ul>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;
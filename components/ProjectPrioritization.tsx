import React from 'react';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, CartesianGrid, Cell, ReferenceLine } from 'recharts';
import { Trophy, TrendingUp, AlertCircle } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { StrategicObjective } from '../types';

const ProjectPrioritization: React.FC = () => {
  const { projects } = useProjects();

  // Helper logic to simulate "Impact" and "Effort" scores if they don't exist in the DB
  // In a real app, these would be fields in the form.
  const chartData = projects.map(p => {
    // Mock Impact Score based on OTD priority (just for visualization)
    let impactScore = 5; // Base
    if (p.objective === StrategicObjective.OTD5) impactScore += 3; // Technology critical
    if (p.objective === StrategicObjective.OTD3) impactScore += 2; // Services visible
    if (p.budget > 200000) impactScore += 1;
    
    // Mock Effort Score based on Budget and Duration
    const durationDays = (new Date(p.endDate).getTime() - new Date(p.startDate).getTime()) / (1000 * 3600 * 24);
    let effortScore = Math.min(10, Math.max(1, (p.budget / 50000) + (durationDays / 90)));

    // Normalize to 0-10
    impactScore = Math.min(10, Math.max(1, impactScore));
    effortScore = Math.min(10, Math.max(1, effortScore));

    return {
      id: p.id,
      name: p.name,
      x: Math.round(effortScore * 10) / 10, // Effort
      y: Math.round(impactScore * 10) / 10, // Impact
      z: p.budget, // Bubble size
      objective: p.objective,
      status: p.status
    };
  });

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-slate-200 shadow-lg rounded-xl">
          <p className="font-bold text-slate-800 mb-1">{data.name}</p>
          <p className="text-xs text-slate-500 mb-2">{data.objective}</p>
          <div className="space-y-1 text-sm">
            <p className="text-cyan-600">Impacto: <span className="font-semibold">{data.y}</span></p>
            <p className="text-slate-600">Esfuerzo: <span className="font-semibold">{data.x}</span></p>
            <p className="text-slate-400 text-xs mt-2">Presupuesto: ${data.z.toLocaleString()}</p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Priorización de Portafolio</h2>
        <p className="text-slate-500">Matriz de decisión para evaluar Impacto vs. Esfuerzo de implementación.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Matrix Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm min-h-[500px] relative">
          <div className="absolute top-6 left-6 z-10 bg-slate-50/90 p-2 rounded-lg border border-slate-100 text-xs">
            <span className="font-bold text-emerald-600 block">Cuadrante I: Victorias Rápidas</span>
            <span className="text-slate-500">Alto Impacto / Bajo Esfuerzo</span>
          </div>
          
          <div className="h-[450px] w-full mt-8">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" dataKey="x" name="Esfuerzo" unit="" domain={[0, 10]} label={{ value: 'Esfuerzo / Complejidad', position: 'bottom', offset: 0 }} />
                <YAxis type="number" dataKey="y" name="Impacto" unit="" domain={[0, 10]} label={{ value: 'Impacto Estratégico', angle: -90, position: 'left' }} />
                <ZAxis type="number" dataKey="z" range={[100, 800]} name="Presupuesto" />
                <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
                <ReferenceLine x={5} stroke="#cbd5e1" strokeDasharray="3 3" />
                <ReferenceLine y={5} stroke="#cbd5e1" strokeDasharray="3 3" />
                <Scatter name="Proyectos" data={chartData} fill="#06b6d4">
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.y >= 5 ? (entry.x <= 5 ? '#10b981' : '#3b82f6') : (entry.x <= 5 ? '#f59e0b' : '#ef4444')} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          
          <div className="flex justify-center gap-6 mt-4 text-xs">
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div> Victorias Rápidas
             </div>
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div> Proyectos Mayores
             </div>
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-amber-500 rounded-full"></div> Rellenos
             </div>
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div> Descartar/Revisar
             </div>
          </div>
        </div>

        {/* Priority List */}
        <div className="space-y-4">
           <div className="bg-gradient-to-br from-cyan-600 to-blue-600 p-6 rounded-2xl text-white shadow-lg">
              <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                 <Trophy size={20} className="text-yellow-300" /> Top Prioridades
              </h3>
              <p className="text-sm opacity-90 mb-4">Proyectos sugeridos basados en la relación Impacto/Costo.</p>
              
              <div className="space-y-3">
                 {chartData
                    .sort((a, b) => (b.y / (b.x || 1)) - (a.y / (a.x || 1))) // Simple ROI sort
                    .slice(0, 3)
                    .map((p, idx) => (
                       <div key={p.id} className="bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/10 flex items-center gap-3">
                          <div className="font-bold text-2xl opacity-50">#{idx + 1}</div>
                          <div className="flex-1 min-w-0">
                             <div className="font-semibold text-sm truncate">{p.name}</div>
                             <div className="text-xs opacity-70">Impacto: {p.y} | Esfuerzo: {p.x}</div>
                          </div>
                       </div>
                    ))}
              </div>
           </div>

           <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                 <AlertCircle size={20} className="text-amber-500" /> Atención Requerida
              </h3>
              <p className="text-xs text-slate-500 mb-3">Proyectos con alto esfuerzo pero bajo impacto estimado.</p>
              <ul className="space-y-2">
                 {chartData
                    .filter(p => p.x > 7 && p.y < 5)
                    .map(p => (
                       <li key={p.id} className="text-sm text-slate-600 py-2 border-b border-slate-50 last:border-0">
                          {p.name}
                       </li>
                    ))}
                 {chartData.filter(p => p.x > 7 && p.y < 5).length === 0 && (
                    <li className="text-sm text-slate-400 italic">No se detectaron proyectos críticos.</li>
                 )}
              </ul>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectPrioritization;
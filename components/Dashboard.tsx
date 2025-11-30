import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { Wallet, TrendingUp, AlertTriangle, CheckCircle2, Target } from 'lucide-react';
import { ProjectStatus, StrategicObjective } from '../types';
import { useProjects } from '../context/ProjectContext';
import { STRATEGIC_OBJECTIVES_DETAILS } from '../constants';

const Dashboard: React.FC = () => {
  const { projects } = useProjects();
  
  const totalBudget = projects.reduce((acc, curr) => acc + curr.budget, 0);
  const totalSpent = projects.reduce((acc, curr) => acc + curr.spent, 0);
  const activeProjects = projects.filter(p => p.status === ProjectStatus.IN_PROGRESS).length;
  const delayedProjects = projects.filter(p => p.status === ProjectStatus.DELAYED).length;

  const statusData = [
    { name: 'En Ejecución', value: activeProjects, color: '#06b6d4' }, // cyan-500
    { name: 'Retrasado', value: delayedProjects, color: '#ef4444' }, // red-500
    { name: 'Completado', value: projects.filter(p => p.status === ProjectStatus.COMPLETED).length, color: '#10b981' }, // emerald-500
    { name: 'Planificado', value: projects.filter(p => p.status === ProjectStatus.PLANNED).length, color: '#64748b' }, // slate-500
  ].filter(d => d.value > 0);

  // Group by OTD
  const otdData = Object.values(StrategicObjective).map(otd => ({
    name: otd.split(' - ')[0], // Get just OTD2, OTD3 etc
    fullName: otd,
    count: projects.filter(p => p.objective === otd).length
  })).filter(d => d.count > 0);

  const budgetData = projects.map(p => ({
    name: p.name.length > 20 ? p.name.substring(0, 20) + '...' : p.name,
    Presupuesto: p.budget,
    Gastado: p.spent
  }));

  const StatCard = ({ title, value, subtitle, icon, color }: any) => (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start justify-between">
      <div>
        <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
        {subtitle && <p className={`text-xs mt-2 ${color ? `text-${color}-600` : 'text-slate-400'}`}>{subtitle}</p>}
      </div>
      <div className={`p-3 rounded-xl ${color === 'red' ? 'bg-red-50 text-red-600' : color === 'emerald' ? 'bg-emerald-50 text-emerald-600' : 'bg-cyan-50 text-cyan-600'}`}>
        {icon}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Panel de Control Ejecutivo</h2>
        <p className="text-slate-500">Visión general del portafolio de transformación digital.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Presupuesto Total" 
          value={`$${totalBudget.toLocaleString()}`} 
          subtitle={`${((totalSpent / totalBudget) * 100).toFixed(1)}% Ejecutado`}
          icon={<Wallet size={24} />}
          color="cyan"
        />
        <StatCard 
          title="Proyectos Activos" 
          value={activeProjects} 
          subtitle="En fase de ejecución"
          icon={<TrendingUp size={24} />}
          color="cyan"
        />
        <StatCard 
          title="Proyectos Retrasados" 
          value={delayedProjects} 
          subtitle="Requieren atención inmediata"
          icon={<AlertTriangle size={24} />}
          color="red"
        />
        <StatCard 
          title="Completados" 
          value={projects.filter(p => p.status === ProjectStatus.COMPLETED).length} 
          subtitle="Proyectos cerrados exitosamente"
          icon={<CheckCircle2 size={24} />}
          color="emerald"
        />
      </div>

      {/* Strategic Alignment Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Target className="text-cyan-600" size={24} />
          <h3 className="font-bold text-lg text-slate-800">Alineamiento con Objetivos Estratégicos (OTD)</h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={otdData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={50} tick={{ fontSize: 14, fontWeight: 'bold', fill: '#475569' }} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number, name: string, props: any) => [value, 'Proyectos']}
                  labelFormatter={(label) => label}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={32}>
                  {otdData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#06b6d4' : '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 overflow-y-auto max-h-64 pr-2">
            {Object.entries(STRATEGIC_OBJECTIVES_DETAILS).map(([key, desc]) => {
              const count = projects.filter(p => p.objective === key).length;
              const shortKey = key.split(' - ')[0];
              return (
                <div key={key} className="flex gap-3 items-start p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 font-bold text-sm ${count > 0 ? 'bg-cyan-100 text-cyan-700' : 'bg-slate-100 text-slate-400'}`}>
                    {shortKey}
                  </div>
                  <div>
                     <h4 className="font-semibold text-slate-800 text-sm flex justify-between w-full">
                        {key}
                        <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full text-slate-500">{count} Proyectos</span>
                     </h4>
                     <p className="text-xs text-slate-500 mt-1 leading-relaxed">{desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Budget Execution Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-lg text-slate-800 mb-6">Ejecución Presupuestal por Proyecto</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} interval={0} angle={-15} textAnchor="end" height={60} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(value) => `$${value/1000}k`} />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="Presupuesto" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Gastado" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-lg text-slate-800 mb-6">Estado del Portafolio</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-3">
             {statusData.map((status, idx) => (
               <div key={idx} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: status.color }}></div>
                    <span className="text-slate-600">{status.name}</span>
                  </div>
                  <span className="font-semibold text-slate-800">{status.value}</span>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
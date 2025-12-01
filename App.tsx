import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ProjectList from './components/ProjectList';
import ProjectDetail from './components/ProjectDetail';
import ProjectForm from './components/ProjectForm';
import ProjectPrioritization from './components/ProjectPrioritization';
import ProjectTracking from './components/ProjectTracking';
import { ProjectProvider } from './context/ProjectContext';

const App: React.FC = () => {
  return (
    <ProjectProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<ProjectList />} />
            <Route path="/projects/new" element={<ProjectForm />} />
            <Route path="/projects/edit/:id" element={<ProjectForm />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/prioritization" element={<ProjectPrioritization />} />
            <Route path="/tracking" element={<ProjectTracking />} />
            <Route path="/settings" element={<div className="p-8 text-slate-500">Configuración (En desarrollo)</div>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </HashRouter>
    </ProjectProvider>
  );
};

export default App;
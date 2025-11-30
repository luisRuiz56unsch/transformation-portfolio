import React, { createContext, useContext, useState, useEffect } from 'react';
import { Project } from '../types';
import { MOCK_PROJECTS } from '../constants';

interface ProjectContextType {
  projects: Project[];
  addProject: (project: Project) => void;
  getProject: (id: string) => Project | undefined;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    // Load from local storage or fallback to MOCK
    const saved = localStorage.getItem('seda_projects_v1');
    if (saved) {
      try {
        setProjects(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse projects from local storage", e);
        setProjects(MOCK_PROJECTS);
      }
    } else {
      setProjects(MOCK_PROJECTS);
    }
  }, []);

  const addProject = (project: Project) => {
    const updated = [project, ...projects];
    setProjects(updated);
    localStorage.setItem('seda_projects_v1', JSON.stringify(updated));
  };

  const getProject = (id: string) => projects.find(p => p.id === id);

  return (
    <ProjectContext.Provider value={{ projects, addProject, getProject }}>
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (!context) throw new Error('useProjects must be used within ProjectProvider');
  return context;
};
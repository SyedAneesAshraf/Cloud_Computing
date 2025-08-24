import { useState } from 'react';
import { ProjectManager } from './components/ProjectManager';
import { DatasetManager } from './components/DatasetManager';
import { VersionControl } from './components/VersionControl';

interface Project {
  id: string;
  name: string;
  description: string;
  created_at: string;
  datasets_count: number;
}

interface Dataset {
  id: string;
  name: string;
  size: number;
  rows: number;
  columns: number;
  created_at: string;
  latest_version: string;
  file_type: string;
}

type Page = 'landing' | 'projects' | 'datasets' | 'versions';

/**
 * Main ChronoLeap Application
 * Real cloud-native data science platform with Git-like version control
 */
function App() {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null);

  const handleGetStarted = () => {
    setCurrentPage('projects');
  };

  const handleProjectSelect = (project: Project) => {
    setSelectedProject(project);
    setCurrentPage('datasets');
  };

  const handleDatasetSelect = (dataset: Dataset) => {
    setSelectedDataset(dataset);
    setCurrentPage('versions');
  };

  const handleVersionSelect = (version: any) => {
    console.log('Selected version:', version);
    // TODO: Implement version viewer/editor
  };

  const handleBackToProjects = () => {
    setSelectedProject(null);
    setSelectedDataset(null);
    setCurrentPage('projects');
  };

  const handleBackToDatasets = () => {
    setSelectedDataset(null);
    setCurrentPage('datasets');
  };

  const handleAPITest = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/health');
      const data = await response.json();
      alert(`✅ Backend API Test Successful!\n\nResponse: ${JSON.stringify(data, null, 2)}\n\nBackend is running and responsive.`);
    } catch (error) {
      alert(`❌ Backend API Test Failed!\n\nError: ${error}\n\nMake sure the backend is running on port 3001.`);
    }
  };

  // Navigation Header
  const renderNavigation = () => (
    <nav style={{
      backgroundColor: 'white',
      padding: '1rem 2rem',
      borderBottom: '1px solid #e5e7eb',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <h1 style={{ 
          margin: 0, 
          fontSize: '1.5rem', 
          color: '#1f2937',
          cursor: 'pointer'
        }} onClick={() => setCurrentPage('landing')}>
          🚀 ChronoLeap
        </h1>
        
        {currentPage !== 'landing' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ color: '#6b7280' }}>{'>'}</span>
            
            <button
              onClick={handleBackToProjects}
              style={{
                background: 'none',
                border: 'none',
                color: currentPage === 'projects' ? '#3b82f6' : '#6b7280',
                cursor: 'pointer',
                fontSize: '1rem'
              }}
            >
              Projects
            </button>
            
            {selectedProject && (
              <>
                <span style={{ color: '#6b7280' }}>{'>'}</span>
                <button
                  onClick={handleBackToDatasets}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: currentPage === 'datasets' ? '#3b82f6' : '#6b7280',
                    cursor: 'pointer',
                    fontSize: '1rem'
                  }}
                >
                  {selectedProject.name}
                </button>
              </>
            )}
            
            {selectedDataset && (
              <>
                <span style={{ color: '#6b7280' }}>{'>'}</span>
                <span style={{ color: '#3b82f6', fontSize: '1rem' }}>
                  {selectedDataset.name}
                </span>
              </>
            )}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <button
          onClick={handleAPITest}
          style={{
            backgroundColor: '#8b5cf6',
            color: 'white',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            fontSize: '0.875rem'
          }}
        >
          🔧 Test API
        </button>
        
        <button
          onClick={() => window.open('http://localhost:3001/api/health', '_blank')}
          style={{
            backgroundColor: '#10b981',
            color: 'white',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            fontSize: '0.875rem'
          }}
        >
          📚 API Docs
        </button>
      </div>
    </nav>
  );

  // Render current page content
  const renderContent = () => {
    switch (currentPage) {
      case 'projects':
        return <ProjectManager onProjectSelect={handleProjectSelect} />;
      
      case 'datasets':
        return selectedProject ? (
          <DatasetManager 
            projectId={selectedProject.id} 
            onDatasetSelect={handleDatasetSelect} 
          />
        ) : null;
      
      case 'versions':
        return selectedDataset ? (
          <VersionControl 
            datasetId={selectedDataset.id}
            datasetName={selectedDataset.name}
            onVersionSelect={handleVersionSelect} 
          />
        ) : null;
      
      default:
        return renderLandingPage();
    }
  };

  const renderLandingPage = () => (
    <div style={{
      minHeight: 'calc(100vh - 80px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f9fafb',
      padding: '2rem'
    }}>
      <div style={{
        textAlign: 'center' as const,
        maxWidth: '800px',
        padding: '3rem',
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}>
        <h1 style={{
          fontSize: '3rem',
          fontWeight: 'bold',
          color: '#1f2937',
          marginBottom: '1rem'
        }}>
          🚀 ChronoLeap
        </h1>
        <p style={{
          fontSize: '1.5rem',
          color: '#6b7280',
          marginBottom: '3rem'
        }}>
          Git-like Version Control for Data Science
        </p>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '2rem',
          marginBottom: '3rem',
          textAlign: 'left' as const
        }}>
          <div>
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: 'bold',
              color: '#1f2937',
              marginBottom: '1rem'
            }}>
              ✨ Core Features
            </h3>
            <ul style={{ color: '#6b7280', lineHeight: '1.8' }}>
              <li><strong>Dataset Version Control:</strong> Git-like commits & branches</li>
              <li><strong>Time Travel:</strong> Navigate dataset history instantly</li>
              <li><strong>Real-time Collaboration:</strong> Multi-user editing</li>
              <li><strong>Data Transformations:</strong> Track all changes</li>
              <li><strong>Immutable History:</strong> SHA-256 hashed versions</li>
            </ul>
          </div>

          <div>
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: 'bold',
              color: '#1f2937',
              marginBottom: '1rem'
            }}>
              🏗️ Tech Stack
            </h3>
            <ul style={{ color: '#6b7280', lineHeight: '1.8' }}>
              <li><strong>Frontend:</strong> React 18 + TypeScript</li>
              <li><strong>Backend:</strong> Node.js + Express + TypeScript</li>
              <li><strong>Database:</strong> PostgreSQL + Redis + S3</li>
              <li><strong>Real-time:</strong> WebSockets</li>
              <li><strong>DevOps:</strong> Docker + Microservices</li>
            </ul>
          </div>
        </div>

        <button
          onClick={handleGetStarted}
          style={{
            backgroundColor: '#3b82f6',
            color: 'white',
            padding: '1rem 2rem',
            borderRadius: '8px',
            border: 'none',
            fontSize: '1.125rem',
            fontWeight: 'bold',
            cursor: 'pointer',
            marginRight: '1rem',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#3b82f6'}
        >
          🚀 Start Building
        </button>
        
        <button
          onClick={() => window.open('https://github.com/your-username/chronoleap', '_blank')}
          style={{
            backgroundColor: '#374151',
            color: 'white',
            padding: '1rem 2rem',
            borderRadius: '8px',
            border: 'none',
            fontSize: '1.125rem',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          � View Source
        </button>

        <div style={{
          marginTop: '3rem',
          padding: '1.5rem',
          backgroundColor: '#f3f4f6',
          borderRadius: '8px',
          fontSize: '0.875rem',
          color: '#6b7280'
        }}>
          <strong>🔥 Production Ready:</strong> Complete project structure with authentication, 
          real-time collaboration, data versioning, and enterprise security features.
        </div>
      </div>
    </div>
  );

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f9fafb',
      fontFamily: 'Inter, sans-serif'
    }}>
      {currentPage !== 'landing' && renderNavigation()}
      
      <main style={{
        backgroundColor: currentPage === 'landing' ? '#f9fafb' : 'white'
      }}>
        {renderContent()}
      </main>
    </div>
  );
}

export default App;

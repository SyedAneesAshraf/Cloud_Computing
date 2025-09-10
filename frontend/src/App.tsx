import { useState, useCallback, useEffect } from 'react';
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

interface NavigationState {
  currentPage: 'landing' | 'projects' | 'datasets' | 'versions';
  selectedProject: Project | null;
  selectedDataset: Dataset | null;
  currentBranch: string;
}

/**
 * Main ChronoLeap Application
 * Real cloud-native data science platform with Git-like version control
 */
function App() {
  const [navigationState, setNavigationState] = useState<NavigationState>({
    currentPage: 'landing',
    selectedProject: null,
    selectedDataset: null,
    currentBranch: 'main'
  });
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Persist navigation state to localStorage
  useEffect(() => {
    const savedState = localStorage.getItem('chronoleap-navigation');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        setNavigationState(parsed);
      } catch (e) {
        console.warn('Failed to parse saved navigation state');
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('chronoleap-navigation', JSON.stringify(navigationState));
  }, [navigationState]);

  // Navigation handlers with proper state management
  const handleGetStarted = useCallback(() => {
    setNavigationState(prev => ({ ...prev, currentPage: 'projects' }));
  }, []);

  const handleProjectSelect = useCallback((project: Project) => {
    setNavigationState(prev => ({
      ...prev,
      selectedProject: project,
      currentPage: 'datasets',
      selectedDataset: null // Clear dataset when switching projects
    }));
  }, []);

  const handleDatasetSelect = useCallback((dataset: Dataset) => {
    setNavigationState(prev => ({
      ...prev,
      selectedDataset: dataset,
      currentPage: 'versions'
    }));
  }, []);

  const handleVersionSelect = useCallback((version: any) => {
    console.log('Selected version:', version);
    // TODO: Implement version viewer/editor
  }, []);

  const handleBackToProjects = useCallback(() => {
    setNavigationState(prev => ({
      ...prev,
      selectedProject: null,
      selectedDataset: null,
      currentPage: 'projects',
      currentBranch: 'main'
    }));
  }, []);

  const handleBackToDatasets = useCallback(() => {
    setNavigationState(prev => ({
      ...prev,
      selectedDataset: null,
      currentPage: 'datasets',
      currentBranch: 'main'
    }));
  }, []);

  const handleBranchChange = useCallback((newBranch: string) => {
    setNavigationState(prev => ({
      ...prev,
      currentBranch: newBranch
    }));
  }, []);

  // Enhanced API test with better feedback
  const handleAPITest = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/health');
      const data = await response.json();
      alert(`✅ Backend API Test Successful!\n\nResponse: ${JSON.stringify(data, null, 2)}\n\nBackend is running and responsive.`);
    } catch (error) {
      alert(`❌ Backend API Test Failed!\n\nError: ${error}\n\nMake sure the backend is running on port 3001.`);
    }
  };

  // Enhanced Navigation Header with improved design
  const renderNavigation = () => {
    const { currentPage, selectedProject, selectedDataset } = navigationState;
    
    return (
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Breadcrumbs */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setNavigationState(prev => ({ 
                  ...prev, 
                  currentPage: 'landing',
                  selectedProject: null,
                  selectedDataset: null 
                }))}
                className="flex items-center space-x-2 text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors"
              >
                <span className="text-2xl">🚀</span>
                <span>ChronoLeap</span>
              </button>
              
              {currentPage !== 'landing' && (
                <div className="flex items-center space-x-2 text-sm">
                  <span className="text-gray-400">/</span>
                  
                  <button
                    onClick={handleBackToProjects}
                    className={`hover:text-blue-600 transition-colors ${
                      currentPage === 'projects' ? 'text-blue-600 font-semibold' : 'text-gray-600'
                    }`}
                  >
                    Projects
                  </button>
                  
                  {selectedProject && (
                    <>
                      <span className="text-gray-400">/</span>
                      <button
                        onClick={handleBackToDatasets}
                        className={`hover:text-blue-600 transition-colors max-w-32 truncate ${
                          currentPage === 'datasets' ? 'text-blue-600 font-semibold' : 'text-gray-600'
                        }`}
                        title={selectedProject.name}
                      >
                        {selectedProject.name}
                      </button>
                    </>
                  )}
                  
                  {selectedDataset && (
                    <>
                      <span className="text-gray-400">/</span>
                      <span 
                        className="text-blue-600 font-semibold max-w-32 truncate"
                        title={selectedDataset.name}
                      >
                        {selectedDataset.name}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-3">
              <button
                onClick={handleAPITest}
                className="flex items-center space-x-1 px-3 py-2 text-sm font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-md transition-colors"
              >
                <span>🔧</span>
                <span>Test API</span>
              </button>
              
              <button
                onClick={() => window.open('http://localhost:3001/api/health', '_blank')}
                className="flex items-center space-x-1 px-3 py-2 text-sm font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-md transition-colors"
              >
                <span>📚</span>
                <span>API Docs</span>
              </button>

              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md"
              >
                <span className="text-lg">☰</span>
              </button>
            </div>
          </div>
        </div>
      </nav>
    );
  };

  // Enhanced content rendering with better state management
  const renderContent = () => {
    const { currentPage, selectedProject, selectedDataset } = navigationState;
    
    switch (currentPage) {
      case 'projects':
        return <ProjectManager onProjectSelect={handleProjectSelect} />;
      
      case 'datasets':
        return selectedProject ? (
          <DatasetManager 
            projectId={selectedProject.id} 
            onDatasetSelect={handleDatasetSelect}
            currentBranch={navigationState.currentBranch}
            onBranchChange={handleBranchChange}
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
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto text-center">
        {/* Hero Section */}
        <div className="mb-16">
          <div className="flex items-center justify-center mb-8">
            <div className="text-8xl mr-4">🚀</div>
            <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              ChronoLeap
            </h1>
          </div>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
            Revolutionary Git-like version control for data science. Track, manage, and collaborate on your datasets with enterprise-grade precision.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <button
              onClick={handleGetStarted}
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-lg font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-200 shadow-lg"
            >
              <span className="mr-2">🚀</span>
              Start Building
            </button>
            <button
              onClick={() => window.open('https://github.com/your-username/chronoleap', '_blank')}
              className="inline-flex items-center px-8 py-4 bg-gray-900 text-white text-lg font-semibold rounded-xl hover:bg-gray-800 transform hover:scale-105 transition-all duration-200 shadow-lg"
            >
              <span className="mr-2">⭐</span>
              View Source
            </button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300">
            <div className="text-4xl mb-4">✨</div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Core Features</h3>
            <ul className="text-left space-y-3 text-gray-600">
              <li className="flex items-start">
                <span className="text-green-500 mr-3 mt-1">✓</span>
                <span><strong>Dataset Version Control:</strong> Git-like commits & branches</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-3 mt-1">✓</span>
                <span><strong>Time Travel:</strong> Navigate dataset history instantly</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-3 mt-1">✓</span>
                <span><strong>Real-time Collaboration:</strong> Multi-user editing</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-3 mt-1">✓</span>
                <span><strong>Data Transformations:</strong> Track all changes</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-3 mt-1">✓</span>
                <span><strong>Immutable History:</strong> SHA-256 hashed versions</span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300">
            <div className="text-4xl mb-4">🏗️</div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Tech Stack</h3>
            <ul className="text-left space-y-3 text-gray-600">
              <li className="flex items-start">
                <span className="text-blue-500 mr-3 mt-1">◉</span>
                <span><strong>Frontend:</strong> React 18 + TypeScript</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-3 mt-1">◉</span>
                <span><strong>Backend:</strong> Node.js + Express + TypeScript</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-3 mt-1">◉</span>
                <span><strong>Database:</strong> PostgreSQL + Redis + S3</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-3 mt-1">◉</span>
                <span><strong>Real-time:</strong> WebSockets</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-3 mt-1">◉</span>
                <span><strong>DevOps:</strong> Docker + Microservices</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Status Banner */}
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl p-8 border border-green-200">
          <div className="flex items-center justify-center mb-4">
            <span className="text-3xl mr-3">🔥</span>
            <h3 className="text-2xl font-bold text-gray-900">Production Ready</h3>
          </div>
          <p className="text-gray-700 leading-relaxed">
            Complete project structure with authentication, real-time collaboration, 
            data versioning, and enterprise security features. Built for scale with 
            cloud-native architecture.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">Git-like</div>
            <div className="text-gray-600">Version Control</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">Real-time</div>
            <div className="text-gray-600">Collaboration</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">Cloud</div>
            <div className="text-gray-600">Native</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-indigo-600 mb-2">Enterprise</div>
            <div className="text-gray-600">Security</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen font-inter transition-colors duration-200 ${
      darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
    }`}>
      {navigationState.currentPage !== 'landing' && renderNavigation()}
      
      <main className={`transition-colors duration-200 ${
        navigationState.currentPage === 'landing' 
          ? 'bg-gradient-to-br from-blue-50 via-white to-purple-50' 
          : darkMode ? 'bg-gray-900' : 'bg-white'
      }`}>
        {renderContent()}
      </main>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

export default App;

import { useState } from 'react';

/**
 * Main App Component for ChronoLeap
 * A cloud-native data science platform with Git-like version control for datasets
 */
function App() {
  const [currentPage, setCurrentPage] = useState<'landing' | 'dashboard'>('landing');

  const handleGetStarted = () => {
    console.log('Get Started clicked!');
    setCurrentPage('dashboard');
  };

  if (currentPage === 'dashboard') {
    return (
      <div style={{
        minHeight: '100vh',
        backgroundColor: '#f9fafb',
        fontFamily: 'Inter, sans-serif',
        padding: '2rem'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto'
        }}>
          <header style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2rem',
            padding: '1rem',
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}>
            <h1 style={{
              fontSize: '1.5rem',
              fontWeight: 'bold',
              color: '#1f2937',
              margin: 0
            }}>
              🚀 ChronoLeap Dashboard
            </h1>
            <button
              onClick={() => setCurrentPage('landing')}
              style={{
                backgroundColor: '#6b7280',
                color: 'white',
                padding: '8px 16px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              ← Back to Home
            </button>
          </header>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.5rem'
          }}>
            <div style={{
              backgroundColor: 'white',
              padding: '1.5rem',
              borderRadius: '8px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ color: '#1f2937', marginTop: 0 }}>📊 Projects</h3>
              <p style={{ color: '#6b7280' }}>Manage your data science projects</p>
              <button style={{
                backgroundColor: '#3b82f6',
                color: 'white',
                padding: '8px 16px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer'
              }}>
                Create Project
              </button>
            </div>

            <div style={{
              backgroundColor: 'white',
              padding: '1.5rem',
              borderRadius: '8px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ color: '#1f2937', marginTop: 0 }}>📁 Datasets</h3>
              <p style={{ color: '#6b7280' }}>Upload and version control your datasets</p>
              <button style={{
                backgroundColor: '#10b981',
                color: 'white',
                padding: '8px 16px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer'
              }}>
                Upload Dataset
              </button>
            </div>
          </div>

          <div style={{
            marginTop: '2rem',
            padding: '1.5rem',
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}>
            <h3 style={{ color: '#1f2937', marginTop: 0 }}>🔄 Activity</h3>
            <div style={{ color: '#6b7280' }}>
              <p>• Welcome to ChronoLeap!</p>
              <p>• Backend API: <a href="http://localhost:3001/api/health" style={{ color: '#3b82f6' }}>localhost:3001</a></p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f9fafb',
      fontFamily: 'Inter, sans-serif'
    }}>
      <div style={{
        textAlign: 'center' as const,
        maxWidth: '600px',
        padding: '2rem',
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
      }}>
        <h1 style={{
          fontSize: '2.5rem',
          fontWeight: 'bold',
          color: '#1f2937',
          marginBottom: '1rem'
        }}>
          🚀 ChronoLeap
        </h1>
        <p style={{
          fontSize: '1.25rem',
          color: '#6b7280',
          marginBottom: '2rem'
        }}>
          Data Science Platform with Git-like Version Control
        </p>
        
        <div style={{
          textAlign: 'left' as const,
          marginBottom: '2rem'
        }}>
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: '#1f2937',
            marginBottom: '1rem'
          }}>
            ✨ Core Features
          </h2>
          <ul style={{ color: '#6b7280', lineHeight: '1.6' }}>
            <li>📊 <strong>Dataset Version Control:</strong> Git-like commits, branches, and merging</li>
            <li>🔄 <strong>Data Transformations:</strong> Filter, sort, add/remove columns with history</li>
            <li>⏰ <strong>Time Travel:</strong> Navigate through dataset versions instantly</li>
            <li>👥 <strong>Real-time Collaboration:</strong> Multiple users working simultaneously</li>
            <li>📈 <strong>Data Visualization:</strong> Interactive charts and statistical analysis</li>
            <li>🔒 <strong>Enterprise Security:</strong> JWT auth, OAuth, role-based access</li>
          </ul>
        </div>

        <div style={{
          textAlign: 'left' as const,
          marginBottom: '2rem'
        }}>
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: '#1f2937',
            marginBottom: '1rem'
          }}>
            🏗️ Architecture
          </h2>
          <ul style={{ color: '#6b7280', lineHeight: '1.6' }}>
            <li>⚛️ <strong>Frontend:</strong> React 18 + TypeScript + Tailwind CSS</li>
            <li>🟢 <strong>Backend:</strong> Node.js + Express + TypeScript</li>
            <li>🗄️ <strong>Database:</strong> PostgreSQL + Redis + S3</li>
            <li>🔄 <strong>Real-time:</strong> WebSockets for collaboration</li>
            <li>🐳 <strong>Deployment:</strong> Docker containers + Microservices</li>
          </ul>
        </div>

        <div style={{
          display: 'flex',
          gap: '1rem',
          justifyContent: 'center',
          flexWrap: 'wrap' as const
        }}>
          <button
            onClick={handleGetStarted}
            style={{
              backgroundColor: '#3b82f6',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '8px',
              border: 'none',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            🚀 Get Started
          </button>
          <button
            onClick={() => window.open('http://localhost:3001/api/health', '_blank')}
            style={{
              backgroundColor: '#10b981',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '8px',
              border: 'none',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            📚 API Documentation
          </button>
        </div>

        <div style={{
          marginTop: '2rem',
          padding: '1rem',
          backgroundColor: '#f3f4f6',
          borderRadius: '6px',
          fontSize: '14px',
          color: '#6b7280'
        }}>
          ChronoLeap - Making data science collaboration as easy as Git.<br/>
          Complete project structure created with production-ready components.
        </div>
      </div>
    </div>
  );
}

export default App;

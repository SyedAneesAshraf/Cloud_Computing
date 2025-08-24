import React, { useState, useEffect } from 'react';

interface DatasetVersion {
  id: string;
  version: string;
  commit_hash: string;
  message: string;
  author: string;
  created_at: string;
  changes_summary: {
    rows_added: number;
    rows_deleted: number;
    columns_modified: number;
  };
  file_size: number;
}

interface Branch {
  name: string;
  commit_hash: string;
  is_main: boolean;
  created_at: string;
}

interface VersionControlProps {
  datasetId: string;
  datasetName: string;
  onVersionSelect: (version: DatasetVersion) => void;
}

/**
 * Real Version Control Component
 * Implements Git-like versioning for datasets
 */
export const VersionControl: React.FC<VersionControlProps> = ({ 
  datasetId, 
  datasetName, 
  onVersionSelect 
}) => {
  const [versions, setVersions] = useState<DatasetVersion[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [currentBranch, setCurrentBranch] = useState('main');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCommitForm, setShowCommitForm] = useState(false);
  const [commitMessage, setCommitMessage] = useState('');
  const [showBranchForm, setShowBranchForm] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');

  const API_BASE = 'http://localhost:3001/api';

  useEffect(() => {
    fetchVersions();
    fetchBranches();
  }, [datasetId, currentBranch]);

  const fetchVersions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/datasets/${datasetId}/versions?branch=${currentBranch}`);
      if (response.ok) {
        const data = await response.json();
        setVersions(data.versions || []);
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      setError(`Failed to fetch versions: ${err}`);
      console.error('Error fetching versions:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBranches = async () => {
    try {
      const response = await fetch(`${API_BASE}/datasets/${datasetId}/branches`);
      if (response.ok) {
        const data = await response.json();
        setBranches(data.branches || []);
      }
    } catch (err) {
      console.error('Error fetching branches:', err);
    }
  };

  const createCommit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commitMessage.trim()) return;

    try {
      const response = await fetch(`${API_BASE}/datasets/${datasetId}/commit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: commitMessage.trim(),
          branch: currentBranch,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setVersions(prev => [data.version, ...prev]);
        setCommitMessage('');
        setShowCommitForm(false);
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      setError(`Failed to create commit: ${err}`);
    }
  };

  const createBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim()) return;

    try {
      const response = await fetch(`${API_BASE}/datasets/${datasetId}/branches`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newBranchName.trim(),
          source_branch: currentBranch,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setBranches(prev => [...prev, data.branch]);
        setNewBranchName('');
        setShowBranchForm(false);
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      setError(`Failed to create branch: ${err}`);
    }
  };

  const switchBranch = (branchName: string) => {
    setCurrentBranch(branchName);
  };

  const revertToVersion = async (versionId: string) => {
    if (!confirm('Are you sure you want to revert to this version? This will create a new commit.')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/datasets/${datasetId}/revert`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          version_id: versionId,
          branch: currentBranch,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setVersions(prev => [data.version, ...prev]);
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      setError(`Failed to revert: ${err}`);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getChangeIcon = (changes: DatasetVersion['changes_summary']): string => {
    const totalChanges = changes.rows_added + changes.rows_deleted + changes.columns_modified;
    if (totalChanges === 0) return '📝';
    if (changes.rows_added > changes.rows_deleted) return '📈';
    if (changes.rows_deleted > changes.rows_added) return '📉';
    return '🔄';
  };

  return (
    <div style={{ padding: '1.5rem' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '2rem' 
      }}>
        <h2 style={{ margin: 0, color: '#1f2937' }}>
          🔄 Version Control - {datasetName}
        </h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={() => setShowBranchForm(true)}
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
            🌿 New Branch
          </button>
          <button
            onClick={() => setShowCommitForm(true)}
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
            💾 Commit Changes
          </button>
        </div>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#fee2e2',
          color: '#dc2626',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '1rem'
        }}>
          {error}
        </div>
      )}

      {/* Branch Selector */}
      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
          Current Branch:
        </label>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {branches.map(branch => (
            <button
              key={branch.name}
              onClick={() => switchBranch(branch.name)}
              style={{
                backgroundColor: currentBranch === branch.name ? '#3b82f6' : '#f3f4f6',
                color: currentBranch === branch.name ? 'white' : '#374151',
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.875rem'
              }}
            >
              🌿 {branch.name} {branch.is_main && '(main)'}
            </button>
          ))}
        </div>
      </div>

      {/* Commit Form */}
      {showCommitForm && (
        <div style={{
          backgroundColor: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          marginBottom: '2rem'
        }}>
          <h3 style={{ marginTop: 0, color: '#1f2937' }}>💾 Create New Commit</h3>
          <form onSubmit={createCommit}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                Commit Message *
              </label>
              <input
                type="text"
                value={commitMessage}
                onChange={(e) => setCommitMessage(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '1rem'
                }}
                placeholder="Describe your changes..."
                required
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                type="submit"
                style={{
                  backgroundColor: '#10b981',
                  color: 'white',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                💾 Commit
              </button>
              <button
                type="button"
                onClick={() => setShowCommitForm(false)}
                style={{
                  backgroundColor: '#6b7280',
                  color: 'white',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Branch Form */}
      {showBranchForm && (
        <div style={{
          backgroundColor: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          marginBottom: '2rem'
        }}>
          <h3 style={{ marginTop: 0, color: '#1f2937' }}>🌿 Create New Branch</h3>
          <form onSubmit={createBranch}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                Branch Name *
              </label>
              <input
                type="text"
                value={newBranchName}
                onChange={(e) => setNewBranchName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '1rem'
                }}
                placeholder="e.g., feature/new-analysis"
                required
              />
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0.5rem 0 0 0' }}>
                Will branch from: <strong>{currentBranch}</strong>
              </p>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                type="submit"
                style={{
                  backgroundColor: '#8b5cf6',
                  color: 'white',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                🌿 Create Branch
              </button>
              <button
                type="button"
                onClick={() => setShowBranchForm(false)}
                style={{
                  backgroundColor: '#6b7280',
                  color: 'white',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Version History */}
      <div style={{ backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden' }}>
        <h3 style={{ 
          margin: 0, 
          padding: '1rem 1.5rem', 
          backgroundColor: '#f9fafb', 
          borderBottom: '1px solid #e5e7eb',
          color: '#1f2937'
        }}>
          📚 Version History ({currentBranch})
        </h3>
        
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>🔄</div>
            <p>Loading version history...</p>
          </div>
        ) : versions.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📝</div>
            <p style={{ color: '#6b7280' }}>No versions yet. Create your first commit!</p>
          </div>
        ) : (
          <div>
            {versions.map((version, index) => (
              <div
                key={version.id}
                style={{
                  padding: '1.5rem',
                  borderBottom: index < versions.length - 1 ? '1px solid #e5e7eb' : 'none',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s'
                }}
                onClick={() => onVersionSelect(version)}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '1.2rem' }}>
                        {getChangeIcon(version.changes_summary)}
                      </span>
                      <strong style={{ color: '#1f2937' }}>v{version.version}</strong>
                      <span style={{ 
                        backgroundColor: '#f3f4f6', 
                        color: '#374151', 
                        padding: '0.25rem 0.5rem', 
                        borderRadius: '4px', 
                        fontSize: '0.75rem',
                        fontFamily: 'monospace'
                      }}>
                        {version.commit_hash.substring(0, 8)}
                      </span>
                    </div>
                    
                    <p style={{ 
                      margin: '0 0 0.5rem 0', 
                      color: '#1f2937', 
                      fontWeight: '500' 
                    }}>
                      {version.message}
                    </p>
                    
                    <div style={{ 
                      display: 'flex', 
                      gap: '1rem', 
                      fontSize: '0.875rem', 
                      color: '#6b7280' 
                    }}>
                      <span>👤 {version.author}</span>
                      <span>📅 {new Date(version.created_at).toLocaleString()}</span>
                      <span>💾 {formatFileSize(version.file_size)}</span>
                    </div>
                    
                    {version.changes_summary && (
                      <div style={{ 
                        display: 'flex', 
                        gap: '1rem', 
                        fontSize: '0.75rem', 
                        color: '#9ca3af',
                        marginTop: '0.5rem'
                      }}>
                        <span>+{version.changes_summary.rows_added} rows</span>
                        <span>-{version.changes_summary.rows_deleted} rows</span>
                        <span>~{version.changes_summary.columns_modified} cols</span>
                      </div>
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        revertToVersion(version.id);
                      }}
                      style={{
                        backgroundColor: '#f59e0b',
                        color: 'white',
                        padding: '0.5rem',
                        borderRadius: '4px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.75rem'
                      }}
                      title="Revert to this version"
                    >
                      ↩️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

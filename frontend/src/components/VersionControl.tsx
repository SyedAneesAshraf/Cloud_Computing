import React, { useState, useEffect, useCallback } from 'react';
import DataViewer from './DataViewer';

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
  ahead_count?: number;
  behind_count?: number;
}

interface VersionControlProps {
  datasetId: string;
  datasetName: string;
  onVersionSelect: (version: DatasetVersion) => void;
}

/**
 * Enhanced Version Control Component
 * Implements Git-like versioning for datasets with improved UX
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
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCommitForm, setShowCommitForm] = useState(false);
  const [commitMessage, setCommitMessage] = useState('');
  const [showBranchForm, setShowBranchForm] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [commitLoading, setCommitLoading] = useState(false);
  const [branchCreating, setBranchCreating] = useState(false);
  const [showDataViewer, setShowDataViewer] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<DatasetVersion | null>(null);

  const API_BASE = 'http://localhost:3001/api';

  useEffect(() => {
    fetchVersions();
    fetchBranches();
  }, [datasetId, currentBranch]);

  const fetchVersions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/versions/${datasetId}/commits?branch=${currentBranch}&limit=20`);
      if (response.ok) {
        const data = await response.json();
        
        if (data.success && data.commits) {
          // Map backend commit format to frontend version format
          const mappedVersions = data.commits.map((commit: any) => ({
            id: commit.id,
            version: commit.short_hash,
            commit_hash: commit.hash,
            message: commit.message,
            author: commit.author,
            created_at: commit.timestamp,
            changes_summary: {
              rows_added: commit.changes?.rows_added || 0,
              rows_deleted: commit.changes?.rows_deleted || 0,
              columns_modified: (commit.changes?.columns_added || 0) + (commit.changes?.columns_deleted || 0)
            },
            file_size: commit.stats?.file_size || 0
          }));
          
          setVersions(mappedVersions);
        } else {
          setVersions([]);
        }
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
    setBranchesLoading(true);
    try {
      const response = await fetch(`${API_BASE}/versions/${datasetId}/branches`);
      if (response.ok) {
        const data = await response.json();
        
        if (data.success && data.branches) {
          // Map backend branch format to frontend format
          const mappedBranches = data.branches.map((branch: any) => ({
            name: branch.name,
            commit_hash: branch.commit_hash,
            is_main: branch.is_main,
            created_at: branch.created_at,
            ahead_count: branch.commits_ahead || 0,
            behind_count: branch.commits_behind || 0
          }));
          
          setBranches(mappedBranches);
          
          // Ensure current branch exists in the list
          const branchExists = mappedBranches.some((b: Branch) => b.name === currentBranch);
          if (!branchExists && mappedBranches.length > 0) {
            setCurrentBranch(mappedBranches[0].name);
          }
        } else {
          setBranches([]);
        }
      }
    } catch (err) {
      console.error('Error fetching branches:', err);
    } finally {
      setBranchesLoading(false);
    }
  };

  const createCommit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commitMessage.trim()) return;

    setCommitLoading(true);
    try {
      const response = await fetch(`${API_BASE}/versions/${datasetId}/commits`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: commitMessage.trim(),
          branch: currentBranch
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setCommitMessage('');
          setShowCommitForm(false);
          await fetchVersions(); // Refresh versions
          await fetchBranches(); // Refresh branches to update commit counts
          alert('✅ Commit created successfully!');
        } else {
          alert(`❌ Failed to create commit: ${data.message}`);
        }
      } else {
        const errorData = await response.json();
        alert(`❌ Failed to create commit: ${errorData.message || response.statusText}`);
      }
    } catch (err) {
      console.error('Error creating commit:', err);
      alert(`❌ Failed to create commit: ${err}`);
    } finally {
      setCommitLoading(false);
    }
  };

  const createBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim()) return;

    setBranchCreating(true);
    try {
      const response = await fetch(`${API_BASE}/versions/${datasetId}/branches`, {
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
        if (data.success) {
          setNewBranchName('');
          setShowBranchForm(false);
          await fetchBranches(); // Refresh branches
          
          // Automatically switch to the new branch
          setCurrentBranch(data.branch.name);
          alert('✅ Branch created successfully!');
        } else {
          alert(`❌ Failed to create branch: ${data.message}`);
        }
      } else {
        const errorData = await response.json();
        alert(`❌ Failed to create branch: ${errorData.message || response.statusText}`);
      }
    } catch (err) {
      console.error('Error creating branch:', err);
      alert(`❌ Failed to create branch: ${err}`);
    } finally {
      setBranchCreating(false);
    }
  };

  const switchBranch = useCallback((branchName: string) => {
    if (branchName !== currentBranch) {
      setCurrentBranch(branchName);
      setError(null); // Clear any existing errors when switching branches
    }
  }, [currentBranch]);

  const deleteBranch = async (branchName: string) => {
    if (branchName === 'main') {
      setError('Cannot delete the main branch');
      return;
    }

    if (!confirm(`Are you sure you want to delete branch "${branchName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/datasets/${datasetId}/branches/${branchName}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setBranches(prev => prev.filter(b => b.name !== branchName));
        
        // Switch to main if deleting current branch
        if (branchName === currentBranch) {
          setCurrentBranch('main');
        }
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      setError(`Failed to delete branch: ${err}`);
    }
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
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              🔄 Version Control
            </h2>
            <p className="text-gray-600">
              Manage versions and branches for <span className="font-semibold text-blue-600">{datasetName}</span>
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => setShowBranchForm(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <span>🌿</span>
              <span>New Branch</span>
            </button>
            <button
              onClick={() => setShowCommitForm(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <span>💾</span>
              <span>Commit Changes</span>
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <span className="text-red-500 text-lg mr-2">⚠️</span>
                <p className="text-red-700">{error}</p>
              </div>
              <button 
                onClick={() => setError(null)}
                className="text-red-500 hover:text-red-700"
              >
                ✕
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Branch Management */}
      <div className="mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Branch</h3>
          <div className="flex flex-wrap gap-2">
            {branchesLoading ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span className="text-gray-500">Loading branches...</span>
              </div>
            ) : branches.length === 0 ? (
              <div className="text-gray-500 italic">No branches found</div>
            ) : (
              branches.map(branch => (
                <div key={branch.name} className="flex items-center">
                  <button
                    onClick={() => switchBranch(branch.name)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-all ${
                      currentBranch === branch.name
                        ? 'bg-blue-50 border-blue-300 text-blue-700'
                        : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span>🌿</span>
                    <span className="font-medium">{branch.name}</span>
                    {branch.is_main && (
                      <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                        main
                      </span>
                    )}
                    {branch.ahead_count && branch.ahead_count > 0 && (
                      <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                        +{branch.ahead_count}
                      </span>
                    )}
                    {branch.behind_count && branch.behind_count > 0 && (
                      <span className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded-full">
                        -{branch.behind_count}
                      </span>
                    )}
                  </button>
                  {!branch.is_main && branch.name !== currentBranch && (
                    <button
                      onClick={() => deleteBranch(branch.name)}
                      className="ml-2 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title={`Delete ${branch.name} branch`}
                    >
                      🗑️
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Commit Form */}
      {showCommitForm && (
        <div className="mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">💾 Create New Commit</h3>
            <form onSubmit={createCommit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Commit Message *
                </label>
                <input
                  type="text"
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe your changes..."
                  required
                />
                <p className="mt-1 text-sm text-gray-500">
                  Target branch: <span className="font-medium text-blue-600">{currentBranch}</span>
                </p>
              </div>
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={commitLoading || !commitMessage.trim()}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                    commitLoading || !commitMessage.trim()
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {commitLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Committing...</span>
                    </>
                  ) : (
                    <>
                      <span>💾</span>
                      <span>Commit</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCommitForm(false)}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Branch Form */}
      {showBranchForm && (
        <div className="mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">🌿 Create New Branch</h3>
            <form onSubmit={createBranch} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Branch Name *
                </label>
                <input
                  type="text"
                  value={newBranchName}
                  onChange={(e) => setNewBranchName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  placeholder="e.g., feature/new-analysis"
                  required
                />
                <p className="mt-1 text-sm text-gray-500">
                  Will branch from: <span className="font-medium text-purple-600">{currentBranch}</span>
                </p>
              </div>
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={branchCreating || !newBranchName.trim()}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                    branchCreating || !newBranchName.trim()
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-purple-600 text-white hover:bg-purple-700'
                  }`}
                >
                  {branchCreating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <span>🌿</span>
                      <span>Create Branch</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBranchForm(false)}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Version History */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              📚 Version History
            </h3>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span>Branch:</span>
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
                {currentBranch}
              </span>
            </div>
          </div>
        </div>
        
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading version history...</p>
          </div>
        ) : versions.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-6xl mb-4">📝</div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">No Versions Yet</h4>
            <p className="text-gray-600">Create your first commit to start tracking changes!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {versions.map((version, index) => (
              <div
                key={version.id}
                className="p-6 hover:bg-gray-50 cursor-pointer transition-colors group"
                onClick={() => onVersionSelect(version)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    {/* Header */}
                    <div className="flex items-center space-x-3 mb-3">
                      <span className="text-2xl">
                        {getChangeIcon(version.changes_summary)}
                      </span>
                      <div className="flex items-center space-x-2">
                        <span className="text-lg font-semibold text-gray-900">
                          v{version.version}
                        </span>
                        <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-mono bg-gray-100 text-gray-700">
                          {version.commit_hash.substring(0, 8)}
                        </span>
                        {index === 0 && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                            Latest
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {/* Commit Message */}
                    <p className="text-gray-900 font-medium mb-3 group-hover:text-blue-600 transition-colors">
                      {version.message}
                    </p>
                    
                    {/* Metadata */}
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center space-x-1">
                        <span>👤</span>
                        <span>{version.author}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span>📅</span>
                        <span>{new Date(version.created_at).toLocaleString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span>💾</span>
                        <span>{formatFileSize(version.file_size)}</span>
                      </div>
                    </div>
                    
                    {/* Changes Summary */}
                    {version.changes_summary && (
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        {version.changes_summary.rows_added > 0 && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-700">
                            +{version.changes_summary.rows_added} rows
                          </span>
                        )}
                        {version.changes_summary.rows_deleted > 0 && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full bg-red-100 text-red-700">
                            -{version.changes_summary.rows_deleted} rows
                          </span>
                        )}
                        {version.changes_summary.columns_modified > 0 && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">
                            ~{version.changes_summary.columns_modified} columns
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Actions */}
                  <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedVersion(version);
                        setShowDataViewer(true);
                      }}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="View dataset at this version"
                    >
                      👁️
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        revertToVersion(version.id);
                      }}
                      className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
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

      {/* Data Viewer Modal */}
      {showDataViewer && selectedVersion && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Dataset Viewer</h3>
                <p className="text-sm text-gray-600">
                  Version {selectedVersion.version} • {selectedVersion.message}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowDataViewer(false);
                  setSelectedVersion(null);
                }}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>
            
            {/* Modal Content */}
            <div className="flex-1 overflow-hidden">
              <DataViewer
                datasetId={datasetId}
                datasetName={datasetName}
                branch={currentBranch}
                commit={selectedVersion.commit_hash}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

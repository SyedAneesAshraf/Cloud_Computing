import React, { useState, useEffect, useCallback, useRef } from 'react';

interface Dataset {
  id: string;
  name: string;
  size: number;
  rows: number;
  columns: number;
  created_at: string;
  latest_version: string;
  file_type: string;
  branch?: string; // Add branch field
}

interface DatasetManagerProps {
  projectId: string;
  onDatasetSelect: (dataset: Dataset) => void;
  currentBranch?: string; // Add current branch prop
  onBranchChange?: (newBranch: string) => void; // Add branch change handler
}

interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

/**
 * Enhanced Dataset Management Component
 * Handles dataset upload, versioning, and metadata with improved UX and branch isolation
 */
export const DatasetManager: React.FC<DatasetManagerProps> = ({ 
  projectId, 
  onDatasetSelect, 
  currentBranch = 'main',
  onBranchChange
}) => {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [branches, setBranches] = useState<string[]>(['main']); // Available branches
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'size' | 'created_at' | 'rows'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const API_BASE = 'http://localhost:3001/api';

  // Fetch datasets with branch isolation
  const fetchDatasets = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE}/datasets/project/${projectId}?branch=${currentBranch}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch datasets`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setDatasets(data.datasets || []);
      } else {
        throw new Error(data.message || 'Failed to fetch datasets');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch datasets';
      setError(errorMessage);
      console.error('Error fetching datasets:', err);
    } finally {
      setLoading(false);
    }
  }, [projectId, currentBranch, API_BASE]);

  useEffect(() => {
    fetchDatasets();
  }, [fetchDatasets]);

  // Fetch available branches for this project
  const fetchBranches = useCallback(async () => {
    try {
      // For demo, we'll use the first dataset to get branches
      // In production, this would be a project-level API call
      if (datasets.length > 0) {
        const response = await fetch(`${API_BASE}/versions/${datasets[0].id}/branches`);
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.branches) {
            const branchNames = data.branches.map((b: any) => b.name);
            setBranches(['main', ...branchNames.filter((name: string) => name !== 'main')]);
          }
        }
      }
    } catch (err) {
      console.error('Error fetching branches:', err);
    }
  }, [datasets, API_BASE]);

  useEffect(() => {
    fetchBranches();
  }, [fetchBranches]);

  const uploadDataset = useCallback(async (file: File) => {
    if (!file) return;

    const allowedTypes = [
      'text/csv',
      'application/json',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    if (!allowedTypes.includes(file.type) && !file.name.endsWith('.parquet')) {
      setError('Unsupported file type. Please upload CSV, JSON, Excel, or Parquet files.');
      return;
    }

    if (file.size > 100 * 1024 * 1024) { // 100MB limit
      setError('File size exceeds 100MB limit.');
      return;
    }

    setUploading(true);
    setError(null);
    setUploadProgress({ loaded: 0, total: file.size, percentage: 0 });

    try {
      const formData = new FormData();
      formData.append('dataset', file);
      formData.append('projectId', projectId);
      formData.append('branch', currentBranch); // Include current branch

      const xhr = new XMLHttpRequest();
      
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentage = Math.round((event.loaded / event.total) * 100);
          setUploadProgress({
            loaded: event.loaded,
            total: event.total,
            percentage
          });
        }
      };

      xhr.onload = () => {
        if (xhr.status === 200) {
          try {
            const data = JSON.parse(xhr.responseText);
            setDatasets(prev => [...prev, data.dataset]);
            setUploadProgress(null);
            setError(null);
            // Show success message
            alert(`✅ Dataset "${file.name}" uploaded successfully!`);
          } catch (parseError) {
            setError('Failed to parse server response');
            setUploadProgress(null);
          }
        } else {
          try {
            const errorData = JSON.parse(xhr.responseText);
            setError(errorData.message || `HTTP ${xhr.status}: ${xhr.statusText}`);
          } catch {
            setError(`Upload failed: HTTP ${xhr.status}`);
          }
          setUploadProgress(null);
        }
      };

      xhr.onerror = () => {
        setError('Upload failed due to network error');
        setUploadProgress(null);
      };

      xhr.open('POST', `${API_BASE}/datasets/upload`);
      xhr.send(formData);

    } catch (err) {
      setError(`Failed to upload dataset: ${err}`);
      console.error('Error uploading dataset:', err);
      setUploadProgress(null);
    } finally {
      setUploading(false);
    }
  }, [projectId, currentBranch, API_BASE]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadDataset(file);
    }
    // Reset input to allow same file selection
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      uploadDataset(file);
    }
  }, [uploadDataset]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const deleteDataset = async (datasetId: string, datasetName: string) => {
    if (!confirm(`Are you sure you want to delete "${datasetName}"? All versions will be lost.`)) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/datasets/${datasetId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setDatasets(prev => prev.filter(d => d.id !== datasetId));
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      setError(`Failed to delete dataset: ${err}`);
      console.error('Error deleting dataset:', err);
    }
  };

  // Enhanced filtering and sorting
  const filteredAndSortedDatasets = datasets
    .filter(dataset => 
      dataset.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'created_at':
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          break;
        case 'size':
          comparison = a.size - b.size;
          break;
        case 'rows':
          comparison = (a.rows || 0) - (b.rows || 0);
          break;
        default:
          comparison = 0;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType: string): string => {
    switch (fileType.toLowerCase()) {
      case 'csv': return '📊';
      case 'json': return '📄';
      case 'xlsx':
      case 'xls': return '📈';
      case 'parquet': return '🗃️';
      default: return '📁';
    }
  };

  if (loading && datasets.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading datasets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">📁 Datasets</h2>
            <p className="text-gray-600">Upload and manage your datasets with Git-like version control</p>
          </div>
          
          {/* Branch Selector */}
          <div className="flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-lg">
            <span className="text-blue-600 font-medium">🌿</span>
            <span className="text-blue-900 font-semibold">Branch:</span>
            {onBranchChange ? (
              <select
                value={currentBranch}
                onChange={(e) => onBranchChange(e.target.value)}
                className="text-blue-700 bg-blue-100 px-2 py-1 rounded font-mono text-sm border-none focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                {branches.map(branch => (
                  <option key={branch} value={branch}>{branch}</option>
                ))}
              </select>
            ) : (
              <span className="text-blue-700 bg-blue-100 px-2 py-1 rounded font-mono text-sm">
                {currentBranch}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <span className="text-red-500 text-lg mr-2">⚠️</span>
            <p className="text-red-700">{error}</p>
            <button 
              onClick={() => setError(null)}
              className="ml-auto text-red-500 hover:text-red-700"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center mb-8 transition-all duration-200 ${
          dragOver 
            ? 'border-blue-400 bg-blue-50' 
            : uploading 
              ? 'border-yellow-400 bg-yellow-50' 
              : 'border-gray-300 bg-white hover:border-gray-400'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div className="text-6xl mb-4">
          {uploading ? '⏳' : dragOver ? '📥' : '📤'}
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          {uploading ? 'Uploading...' : 'Upload Dataset'}
        </h3>
        <p className="text-gray-600 mb-4">
          Drag and drop your file here, or click to browse
        </p>
        
        {/* Upload Progress */}
        {uploadProgress && (
          <div className="mb-4">
            <div className="bg-gray-200 rounded-full h-2 mb-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress.percentage}%` }}
              />
            </div>
            <p className="text-sm text-gray-500">
              {uploadProgress.percentage}% - {formatFileSize(uploadProgress.loaded)} / {formatFileSize(uploadProgress.total)}
            </p>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          disabled={uploading}
          accept=".csv,.json,.xlsx,.xls,.parquet"
          className="hidden"
          id="dataset-upload"
        />
        <label
          htmlFor="dataset-upload"
          className={`inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white transition-colors cursor-pointer ${
            uploading 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
          }`}
        >
          {uploading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Uploading...
            </>
          ) : (
            'Choose File'
          )}
        </label>
        <p className="text-sm text-gray-500 mt-2">
          Supported: CSV, JSON, Excel, Parquet (max 100MB)
        </p>
      </div>

      {/* Search and Sort Controls */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search datasets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="created_at">Sort by Date</option>
            <option value="name">Sort by Name</option>
            <option value="size">Sort by Size</option>
            <option value="rows">Sort by Rows</option>
          </select>
          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {/* Datasets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAndSortedDatasets.length === 0 ? (
          <div className="col-span-full">
            <div className="text-center py-12 bg-white rounded-xl border-2 border-dashed border-gray-300">
              <div className="text-6xl mb-4">📁</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {datasets.length === 0 ? 'No Datasets Yet' : 'No Matching Datasets'}
              </h3>
              <p className="text-gray-600">
                {datasets.length === 0 
                  ? 'Upload your first dataset to begin version control' 
                  : 'Try adjusting your search criteria'
                }
              </p>
            </div>
          </div>
        ) : (
          filteredAndSortedDatasets.map(dataset => (
            <div
              key={dataset.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md hover:-translate-y-1 transition-all duration-200 cursor-pointer group"
              onClick={() => onDatasetSelect(dataset)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{getFileIcon(dataset.file_type)}</span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                      {dataset.name}
                    </h3>
                    <p className="text-sm text-gray-500 uppercase tracking-wide">
                      {dataset.file_type} File
                    </p>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteDataset(dataset.id, dataset.name);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200"
                  title={`Delete ${dataset.name}`}
                >
                  🗑️
                </button>
              </div>
              
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center text-gray-600">
                    <span className="mr-2">📊</span>
                    Rows
                  </span>
                  <span className="font-medium text-gray-900">
                    {dataset.rows?.toLocaleString() || 'Unknown'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center text-gray-600">
                    <span className="mr-2">�</span>
                    Columns
                  </span>
                  <span className="font-medium text-gray-900">
                    {dataset.columns || 'Unknown'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center text-gray-600">
                    <span className="mr-2">💾</span>
                    Size
                  </span>
                  <span className="font-medium text-gray-900">
                    {formatFileSize(dataset.size || 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center text-gray-600">
                    <span className="mr-2">🔖</span>
                    Version
                  </span>
                  <span className="font-medium text-blue-600">
                    v{dataset.latest_version || '1.0'}
                  </span>
                </div>
              </div>
              
              <div className="pt-3 border-t border-gray-100">
                <p className="text-xs text-gray-500">
                  Uploaded {new Date(dataset.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

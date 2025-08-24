import React, { useState, useEffect } from 'react';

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

interface DatasetManagerProps {
  projectId: string;
  onDatasetSelect: (dataset: Dataset) => void;
}

/**
 * Real Dataset Management Component
 * Handles dataset upload, versioning, and metadata
 */
export const DatasetManager: React.FC<DatasetManagerProps> = ({ projectId, onDatasetSelect }) => {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const API_BASE = 'http://localhost:3001/api';

  useEffect(() => {
    fetchDatasets();
  }, [projectId]);

  const fetchDatasets = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/projects/${projectId}/datasets`);
      if (response.ok) {
        const data = await response.json();
        setDatasets(data.datasets || []);
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      setError(`Failed to fetch datasets: ${err}`);
      console.error('Error fetching datasets:', err);
    } finally {
      setLoading(false);
    }
  };

  const uploadDataset = async (file: File) => {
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

    try {
      const formData = new FormData();
      formData.append('dataset', file);
      formData.append('projectId', projectId);

      const response = await fetch(`${API_BASE}/datasets/upload`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setDatasets(prev => [...prev, data.dataset]);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      setError(`Failed to upload dataset: ${err}`);
      console.error('Error uploading dataset:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadDataset(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      uploadDataset(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const deleteDataset = async (datasetId: string) => {
    if (!confirm('Are you sure you want to delete this dataset? All versions will be lost.')) {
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
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>🔄</div>
        <p>Loading datasets...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '1.5rem' }}>
      <h2 style={{ margin: '0 0 2rem 0', color: '#1f2937' }}>📁 Datasets</h2>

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

      {/* Upload Area */}
      <div
        style={{
          border: dragOver ? '2px solid #3b82f6' : '2px dashed #d1d5db',
          borderRadius: '8px',
          padding: '2rem',
          textAlign: 'center',
          backgroundColor: dragOver ? '#eff6ff' : 'white',
          marginBottom: '2rem',
          transition: 'all 0.2s'
        }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
          {uploading ? '⏳' : '📤'}
        </div>
        <h3 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>
          {uploading ? 'Uploading...' : 'Upload Dataset'}
        </h3>
        <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
          Drag and drop your file here, or click to browse
        </p>
        <input
          type="file"
          onChange={handleFileSelect}
          disabled={uploading}
          accept=".csv,.json,.xlsx,.xls,.parquet"
          style={{ display: 'none' }}
          id="dataset-upload"
        />
        <label
          htmlFor="dataset-upload"
          style={{
            backgroundColor: uploading ? '#9ca3af' : '#3b82f6',
            color: 'white',
            padding: '0.75rem 1.5rem',
            borderRadius: '6px',
            cursor: uploading ? 'not-allowed' : 'pointer',
            display: 'inline-block',
            fontWeight: 'bold'
          }}
        >
          {uploading ? 'Uploading...' : 'Choose File'}
        </label>
        <p style={{ 
          fontSize: '0.875rem', 
          color: '#9ca3af', 
          marginTop: '0.5rem',
          margin: '0.5rem 0 0 0'
        }}>
          Supported: CSV, JSON, Excel, Parquet (max 100MB)
        </p>
      </div>

      {/* Datasets Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '1.5rem'
      }}>
        {datasets.length === 0 ? (
          <div style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: '3rem',
            backgroundColor: 'white',
            borderRadius: '8px',
            border: '2px dashed #d1d5db'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📁</div>
            <h3 style={{ color: '#6b7280', marginBottom: '0.5rem' }}>No Datasets Yet</h3>
            <p style={{ color: '#9ca3af' }}>Upload your first dataset to begin version control</p>
          </div>
        ) : (
          datasets.map(dataset => (
            <div
              key={dataset.id}
              style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: '8px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                cursor: 'pointer',
                transition: 'transform 0.2s',
                border: '1px solid #e5e7eb'
              }}
              onClick={() => onDatasetSelect(dataset)}
              onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1.5rem' }}>{getFileIcon(dataset.file_type)}</span>
                  <h3 style={{ 
                    margin: 0, 
                    color: '#1f2937',
                    fontSize: '1.25rem'
                  }}>
                    {dataset.name}
                  </h3>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteDataset(dataset.id);
                  }}
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: '#dc2626',
                    cursor: 'pointer',
                    fontSize: '1.2rem',
                    padding: '0.25rem'
                  }}
                  title="Delete dataset"
                >
                  🗑️
                </button>
              </div>
              
              <div style={{ margin: '1rem 0', color: '#6b7280' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>📏 {dataset.rows?.toLocaleString() || 0} rows</span>
                  <span>📋 {dataset.columns || 0} columns</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>💾 {formatFileSize(dataset.size || 0)}</span>
                  <span>🔖 v{dataset.latest_version || '1.0'}</span>
                </div>
              </div>
              
              <div style={{ 
                fontSize: '0.875rem',
                color: '#9ca3af',
                textAlign: 'right'
              }}>
                Uploaded {new Date(dataset.created_at).toLocaleDateString()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

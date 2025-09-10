import React, { useState, useEffect } from 'react';

interface DataViewerProps {
  datasetId: string;
  datasetName: string;
  branch?: string;
  commit?: string;
}

interface ColumnInfo {
  name: string;
  type: string;
  display_name: string;
}

interface DataResponse {
  success: boolean;
  data: {
    rows: any[];
    columns: ColumnInfo[];
    pagination: {
      page: number;
      limit: number;
      total_rows: number;
      total_pages: number;
      has_next: boolean;
      has_prev: boolean;
    };
    metadata: {
      dataset_id: string;
      dataset_name: string;
      file_type: string;
      size: number;
      branch: string;
      commit: string;
    };
  };
}

/**
 * DataViewer Component
 * Displays dataset content in a table format with pagination
 */
export const DataViewer: React.FC<DataViewerProps> = ({
  datasetId,
  datasetName,
  branch = 'main',
  commit = 'latest'
}) => {
  const [data, setData] = useState<DataResponse['data'] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  const API_BASE = 'http://localhost:3001/api';

  const fetchData = async (page: number = 1, limit: number = 50) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_BASE}/versions/${datasetId}/data?page=${page}&limit=${limit}&branch=${branch}&commit=${commit}`
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result: DataResponse = await response.json();

      if (result.success) {
        setData(result.data);
      } else {
        throw new Error('Failed to fetch data');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load data';
      setError(errorMessage);
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(currentPage, pageSize);
  }, [datasetId, branch, commit, currentPage, pageSize]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  const formatCellValue = (value: any, columnType: string) => {
    if (value === null || value === undefined) {
      return <span className="text-gray-400 italic">null</span>;
    }

    switch (columnType) {
      case 'number':
        return typeof value === 'number' ? value.toLocaleString() : value;
      case 'date':
        return value;
      case 'boolean':
        return (
          <span className={`px-2 py-1 rounded text-xs font-medium ${
            value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {value ? 'true' : 'false'}
          </span>
        );
      default:
        return String(value);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-blue-600 rounded-full animate-pulse"></div>
          <div className="w-4 h-4 bg-blue-600 rounded-full animate-pulse" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-4 h-4 bg-blue-600 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
          <span className="text-gray-600 ml-2">Loading dataset...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <div className="text-red-600 text-lg font-semibold mb-2">⚠️ Error Loading Data</div>
        <p className="text-red-700">{error}</p>
        <button
          onClick={() => fetchData(currentPage, pageSize)}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-500">No data available</div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="flex-shrink-0 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{datasetName}</h3>
            <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
              <span>📊 {data.pagination.total_rows.toLocaleString()} rows</span>
              <span>📋 {data.columns.length} columns</span>
              <span>🌿 {branch}</span>
              <span>📦 {data.metadata.file_type.toUpperCase()}</span>
              <span>💾 {(data.metadata.size / 1024 / 1024).toFixed(2)} MB</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <label className="text-sm text-gray-600">Rows per page:</label>
            <select
              value={pageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              className="border border-gray-300 rounded px-2 py-1 text-sm"
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={200}>200</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200 bg-gray-50">
                  #
                </th>
                {data.columns.map((column) => (
                  <th
                    key={column.name}
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200 bg-gray-50"
                  >
                    <div className="flex items-center space-x-1">
                      <span>{column.display_name}</span>
                      <span className={`text-xs px-1 py-0.5 rounded ${
                        column.type === 'string' ? 'bg-blue-100 text-blue-600' :
                        column.type === 'number' ? 'bg-green-100 text-green-600' :
                        column.type === 'date' ? 'bg-purple-100 text-purple-600' :
                        column.type === 'boolean' ? 'bg-orange-100 text-orange-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {column.type}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.rows.map((row, rowIndex) => (
                <tr key={row._id || rowIndex} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-500 border-r border-gray-200 font-mono bg-gray-50">
                    {row._id || ((currentPage - 1) * pageSize + rowIndex + 1)}
                  </td>
                  {data.columns.map((column) => (
                    <td
                      key={column.name}
                      className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200 max-w-xs truncate"
                      title={String(row[column.name] || '')}
                    >
                      {formatCellValue(row[column.name], column.type)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex-shrink-0 px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
        <div className="text-sm text-gray-600">
          Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, data.pagination.total_rows)} of {data.pagination.total_rows.toLocaleString()} rows
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handlePageChange(1)}
            disabled={currentPage === 1}
            className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            First
          </button>
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={!data.pagination.has_prev}
            className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          <span className="px-3 py-1 text-sm">
            Page {currentPage} of {data.pagination.total_pages}
          </span>
          
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={!data.pagination.has_next}
            className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
          <button
            onClick={() => handlePageChange(data.pagination.total_pages)}
            disabled={currentPage === data.pagination.total_pages}
            className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Last
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataViewer;

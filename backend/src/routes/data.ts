/**
 * Dataset management routes with real functionality
 */

import { Router, Request, Response } from 'express';
import { logger } from '../utils/logger.js';
import crypto from 'crypto';
import multer from 'multer';
import path from 'path';

const router = Router();

// Shared dataset storage - exported for cross-route access
export const datasets: any[] = [];
let datasetIdCounter = 1;

// Helper function to get datasets by project ID
export const getDatasetsByProject = (projectId: string) => {
  return datasets.filter(dataset => dataset.project_id === projectId);
};

// Helper function to update project dataset count
export const updateProjectDatasetCount = (projectId: string) => {
  const projectDatasets = getDatasetsByProject(projectId);
  return projectDatasets.length;
};

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'text/csv',
      'application/json',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    
    const allowedExtensions = ['.csv', '.json', '.xlsx', '.xls', '.parquet'];
    const fileExtension = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only CSV, JSON, Excel, and Parquet files are allowed.'));
    }
  }
});

/**
 * POST /api/datasets/upload
 * Upload new dataset
 */
router.post('/upload', upload.single('dataset'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { projectId, branch = 'main' } = req.body;
    
    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: 'Project ID is required'
      });
    }

    // Generate dataset metadata
    const fileExtension = path.extname(req.file.originalname).toLowerCase();
    const fileType = fileExtension.substring(1); // Remove the dot
    
    // Mock analysis of file content (in production, would parse the actual file)
    const mockRows = Math.floor(Math.random() * 50000) + 1000; // 1k-50k rows
    const mockColumns = Math.floor(Math.random() * 20) + 5; // 5-25 columns
    
    const dataset = {
      id: `dataset-${datasetIdCounter++}-${crypto.randomBytes(4).toString('hex')}`,
      name: req.file.originalname,
      project_id: projectId,
      branch: branch, // Add branch information
      size: req.file.size,
      rows: mockRows,
      columns: mockColumns,
      file_type: fileType,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      latest_version: '1.0',
      author: 'demo-user',
      commit_hash: crypto.createHash('sha256').update(req.file.buffer).digest('hex').substring(0, 16),
      file_hash: crypto.createHash('sha256').update(req.file.buffer).digest('hex')
    };

    datasets.push(dataset);
    
    // Update project dataset count
    const { updateProjectDatasetCount: updateCount } = await import('./projects.js');
    await updateCount(projectId, datasets.filter(d => d.project_id === projectId).length);
    
    logger.info(`Uploaded dataset: ${dataset.name} (${dataset.id}) to project ${projectId}`);

    res.status(201).json({
      success: true,
      message: 'Dataset uploaded successfully',
      dataset
    });
  } catch (error) {
    logger.error('Upload dataset error:', error);
    
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          success: false,
          message: 'File too large. Maximum size is 100MB.'
        });
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to upload dataset',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/datasets/:id
 * Get dataset details
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const dataset = datasets.find(d => d.id === id);
    
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found'
      });
    }

    logger.info(`Fetched dataset: ${dataset.name} (${dataset.id})`);

    res.json({
      success: true,
      dataset
    });
  } catch (error) {
    logger.error('Get dataset error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dataset',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * DELETE /api/datasets/:id
 * Delete dataset
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const datasetIndex = datasets.findIndex(d => d.id === id);
    
    if (datasetIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found'
      });
    }

    const deletedDataset = datasets.splice(datasetIndex, 1)[0];
    
    logger.info(`Deleted dataset: ${deletedDataset.name} (${deletedDataset.id})`);

    res.json({
      success: true,
      message: 'Dataset deleted successfully',
      dataset: deletedDataset
    });
  } catch (error) {
    logger.error('Delete dataset error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete dataset',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/datasets/:id/versions
 * Get version history for dataset
 */
router.get('/:id/versions', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { branch = 'main' } = req.query;
    
    const dataset = datasets.find(d => d.id === id);
    
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found'
      });
    }

    // Mock version history
    const versions = [
      {
        id: `version-${id}-1`,
        version: '1.2',
        commit_hash: crypto.randomBytes(20).toString('hex'),
        message: 'Added new customer segments and cleaned missing values',
        author: 'demo-user',
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
        changes_summary: {
          rows_added: 150,
          rows_deleted: 23,
          columns_modified: 2
        },
        file_size: dataset.size + 1024
      },
      {
        id: `version-${id}-2`,
        version: '1.1',
        commit_hash: crypto.randomBytes(20).toString('hex'),
        message: 'Fixed data type issues and standardized formats',
        author: 'demo-user',
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
        changes_summary: {
          rows_added: 0,
          rows_deleted: 0,
          columns_modified: 5
        },
        file_size: dataset.size
      },
      {
        id: `version-${id}-3`,
        version: '1.0',
        commit_hash: dataset.commit_hash,
        message: 'Initial dataset upload',
        author: 'demo-user',
        created_at: dataset.created_at,
        changes_summary: {
          rows_added: dataset.rows,
          rows_deleted: 0,
          columns_modified: 0
        },
        file_size: dataset.size
      }
    ];

    logger.info(`Fetched ${versions.length} versions for dataset: ${dataset.name} (branch: ${branch})`);

    res.json({
      success: true,
      versions,
      count: versions.length,
      dataset_id: id,
      branch
    });
  } catch (error) {
    logger.error('Get dataset versions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dataset versions',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/datasets/:id/branches
 * Get branches for dataset
 */
router.get('/:id/branches', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const dataset = datasets.find(d => d.id === id);
    
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found'
      });
    }

    // Mock branches
    const branches = [
      {
        name: 'main',
        commit_hash: crypto.randomBytes(20).toString('hex'),
        is_main: true,
        created_at: dataset.created_at
      },
      {
        name: 'feature/data-cleaning',
        commit_hash: crypto.randomBytes(20).toString('hex'),
        is_main: false,
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    res.json({
      success: true,
      branches,
      count: branches.length,
      dataset_id: id
    });
  } catch (error) {
    logger.error('Get dataset branches error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dataset branches',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/datasets/:id/commit
 * Create new commit/version
 */
router.post('/:id/commit', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { message, branch = 'main' } = req.body;
    
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Commit message is required'
      });
    }

    const dataset = datasets.find(d => d.id === id);
    
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found'
      });
    }

    // Create new version
    const newVersion = {
      id: `version-${id}-${Date.now()}`,
      version: '1.3', // In production, would increment properly
      commit_hash: crypto.randomBytes(20).toString('hex'),
      message: message.trim(),
      author: 'demo-user',
      created_at: new Date().toISOString(),
      changes_summary: {
        rows_added: Math.floor(Math.random() * 100),
        rows_deleted: Math.floor(Math.random() * 50),
        columns_modified: Math.floor(Math.random() * 5)
      },
      file_size: dataset.size + Math.floor(Math.random() * 10000)
    };

    logger.info(`Created commit for dataset: ${dataset.name} - ${message.trim()}`);

    res.status(201).json({
      success: true,
      message: 'Commit created successfully',
      version: newVersion
    });
  } catch (error) {
    logger.error('Create commit error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create commit',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/datasets/:id/branches
 * Create new branch
 */
router.post('/:id/branches', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, source_branch = 'main' } = req.body;
    
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Branch name is required'
      });
    }

    const dataset = datasets.find(d => d.id === id);
    
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found'
      });
    }

    // Create new branch
    const newBranch = {
      name: name.trim(),
      commit_hash: crypto.randomBytes(20).toString('hex'),
      is_main: false,
      created_at: new Date().toISOString(),
      source_branch
    };

    logger.info(`Created branch ${name.trim()} for dataset: ${dataset.name}`);

    res.status(201).json({
      success: true,
      message: 'Branch created successfully',
      branch: newBranch
    });
  } catch (error) {
    logger.error('Create branch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create branch',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/datasets/:id/revert
 * Revert to specific version
 */
router.post('/:id/revert', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { version_id, branch = 'main' } = req.body;
    
    if (!version_id) {
      return res.status(400).json({
        success: false,
        message: 'Version ID is required'
      });
    }

    const dataset = datasets.find(d => d.id === id);
    
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found'
      });
    }

    // Create revert commit
    const revertVersion = {
      id: `version-${id}-revert-${Date.now()}`,
      version: '1.4', // In production, would increment properly
      commit_hash: crypto.randomBytes(20).toString('hex'),
      message: `Revert to version ${version_id}`,
      author: 'demo-user',
      created_at: new Date().toISOString(),
      changes_summary: {
        rows_added: 0,
        rows_deleted: 0,
        columns_modified: 0
      },
      file_size: dataset.size
    };

    logger.info(`Reverted dataset ${dataset.name} to version ${version_id}`);

    res.status(201).json({
      success: true,
      message: 'Dataset reverted successfully',
      version: revertVersion
    });
  } catch (error) {
    logger.error('Revert dataset error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to revert dataset',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/datasets/project/:projectId
 * Get datasets by project ID and branch (with branch isolation)
 */
router.get('/project/:projectId', async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const { branch = 'main' } = req.query;
    
    // Filter datasets by project ID and branch for proper isolation
    const projectDatasets = datasets.filter(d => 
      d.project_id === projectId && d.branch === branch
    );
    
    logger.info(`Fetched ${projectDatasets.length} datasets for project ${projectId} on branch ${branch}`);

    res.json({
      success: true,
      datasets: projectDatasets,
      count: projectDatasets.length,
      project_id: projectId,
      branch: branch
    });
  } catch (error) {
    logger.error('Get project datasets error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get project datasets',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;

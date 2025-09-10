/**
 * Version control routes
 * Implements Git-like version control for datasets
 */

import { Router, Request, Response } from 'express';
import { logger } from '../utils/logger.js';
import { datasets } from './data.js';
import crypto from 'crypto';

const router = Router();

// In-memory storage for version control data
const branches: any[] = [];
const commits: any[] = [];
const versions: any[] = [];

/**
 * GET /api/versions/:datasetId/branches
 * Get all branches for a dataset
 */
router.get('/:datasetId/branches', async (req: Request, res: Response) => {
  try {
    const { datasetId } = req.params;
    
    const dataset = datasets.find(d => d.id === datasetId);
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found'
      });
    }

    // Get or create default branches for this dataset
    let datasetBranches = branches.filter(b => b.dataset_id === datasetId);
    
    if (datasetBranches.length === 0) {
      // Create default main branch
      const mainBranch = {
        id: `branch-${datasetId}-main`,
        dataset_id: datasetId,
        name: 'main',
        commit_hash: dataset.commit_hash,
        is_main: true,
        created_at: dataset.created_at,
        author: dataset.author,
        commits_ahead: 0,
        commits_behind: 0,
        last_commit: {
          hash: dataset.commit_hash,
          message: 'Initial dataset upload',
          author: dataset.author,
          timestamp: dataset.created_at
        }
      };
      
      // Create a feature branch for demonstration
      const featureBranch = {
        id: `branch-${datasetId}-feature-cleaning`,
        dataset_id: datasetId,
        name: 'feature/data-cleaning',
        commit_hash: crypto.randomBytes(20).toString('hex'),
        is_main: false,
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        author: dataset.author,
        commits_ahead: 2,
        commits_behind: 0,
        last_commit: {
          hash: crypto.randomBytes(20).toString('hex'),
          message: 'Clean missing values and standardize formats',
          author: dataset.author,
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        }
      };

      branches.push(mainBranch, featureBranch);
      datasetBranches = [mainBranch, featureBranch];
    }

    logger.info(`Fetched ${datasetBranches.length} branches for dataset: ${datasetId}`);

    res.json({
      success: true,
      branches: datasetBranches,
      count: datasetBranches.length,
      dataset_id: datasetId
    });
  } catch (error) {
    logger.error('Get branches error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get branches',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/versions/:datasetId/branches
 * Create a new branch
 */
router.post('/:datasetId/branches', async (req: Request, res: Response) => {
  try {
    const { datasetId } = req.params;
    const { name, source_branch = 'main' } = req.body;
    
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Branch name is required'
      });
    }

    const dataset = datasets.find(d => d.id === datasetId);
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found'
      });
    }

    // Check if branch already exists
    const existingBranch = branches.find(b => b.dataset_id === datasetId && b.name === name.trim());
    if (existingBranch) {
      return res.status(409).json({
        success: false,
        message: 'Branch already exists'
      });
    }

    // Find source branch
    const sourceBranch = branches.find(b => b.dataset_id === datasetId && b.name === source_branch);
    const sourceCommitHash = sourceBranch ? sourceBranch.commit_hash : dataset.commit_hash;

    // Create new branch
    const newBranch = {
      id: `branch-${datasetId}-${Date.now()}`,
      dataset_id: datasetId,
      name: name.trim(),
      commit_hash: sourceCommitHash,
      is_main: false,
      created_at: new Date().toISOString(),
      author: 'demo-user',
      commits_ahead: 0,
      commits_behind: 0,
      source_branch,
      last_commit: {
        hash: sourceCommitHash,
        message: `Created branch from ${source_branch}`,
        author: 'demo-user',
        timestamp: new Date().toISOString()
      }
    };

    branches.push(newBranch);

    logger.info(`Created branch "${name.trim()}" for dataset: ${datasetId}`);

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
 * GET /api/versions/:datasetId/commits
 * Get commit history for a dataset branch
 */
router.get('/:datasetId/commits', async (req: Request, res: Response) => {
  try {
    const { datasetId } = req.params;
    const { branch = 'main', limit = 20 } = req.query;
    
    const dataset = datasets.find(d => d.id === datasetId);
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found'
      });
    }

    // Get or create commits for this dataset
    let datasetCommits = commits.filter(c => c.dataset_id === datasetId && c.branch === branch);
    
    if (datasetCommits.length === 0) {
      // Create sample commit history
      const sampleCommits = [
        {
          id: `commit-${datasetId}-1`,
          dataset_id: datasetId,
          branch: branch,
          hash: crypto.randomBytes(20).toString('hex'),
          short_hash: crypto.randomBytes(4).toString('hex'),
          message: 'Add customer segmentation features and clean outliers',
          author: 'demo-user',
          email: 'demo@chronoleap.com',
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
          changes: {
            rows_added: 0,
            rows_deleted: 15,
            columns_added: 3,
            columns_deleted: 0,
            modifications: ['cleaned outliers', 'added segmentation columns']
          },
          stats: {
            total_rows: dataset.rows - 15,
            total_columns: dataset.columns + 3,
            file_size: dataset.size + 2048
          }
        },
        {
          id: `commit-${datasetId}-2`,
          dataset_id: datasetId,
          branch: branch,
          hash: crypto.randomBytes(20).toString('hex'),
          short_hash: crypto.randomBytes(4).toString('hex'),
          message: 'Fix data type inconsistencies and standardize formats',
          author: 'demo-user',
          email: 'demo@chronoleap.com',
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
          changes: {
            rows_added: 0,
            rows_deleted: 0,
            columns_added: 0,
            columns_deleted: 1,
            modifications: ['standardized date formats', 'converted data types']
          },
          stats: {
            total_rows: dataset.rows,
            total_columns: dataset.columns,
            file_size: dataset.size
          }
        },
        {
          id: `commit-${datasetId}-3`,
          dataset_id: datasetId,
          branch: branch,
          hash: dataset.commit_hash,
          short_hash: dataset.commit_hash.substring(0, 8),
          message: 'Initial dataset upload',
          author: dataset.author,
          email: 'demo@chronoleap.com',
          timestamp: dataset.created_at,
          changes: {
            rows_added: dataset.rows,
            rows_deleted: 0,
            columns_added: dataset.columns,
            columns_deleted: 0,
            modifications: ['initial upload']
          },
          stats: {
            total_rows: dataset.rows,
            total_columns: dataset.columns,
            file_size: dataset.size
          }
        }
      ];

      commits.push(...sampleCommits);
      datasetCommits = sampleCommits;
    }

    // Apply limit
    const limitedCommits = datasetCommits.slice(0, parseInt(limit as string));

    logger.info(`Fetched ${limitedCommits.length} commits for dataset: ${datasetId} (branch: ${branch})`);

    res.json({
      success: true,
      commits: limitedCommits,
      count: limitedCommits.length,
      total: datasetCommits.length,
      dataset_id: datasetId,
      branch
    });
  } catch (error) {
    logger.error('Get commits error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get commits',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/versions/:datasetId/commits
 * Create a new commit
 */
router.post('/:datasetId/commits', async (req: Request, res: Response) => {
  try {
    const { datasetId } = req.params;
    const { message, branch = 'main', changes } = req.body;
    
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Commit message is required'
      });
    }

    const dataset = datasets.find(d => d.id === datasetId);
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found'
      });
    }

    // Create new commit
    const newCommit = {
      id: `commit-${datasetId}-${Date.now()}`,
      dataset_id: datasetId,
      branch: branch,
      hash: crypto.randomBytes(20).toString('hex'),
      short_hash: crypto.randomBytes(4).toString('hex'),
      message: message.trim(),
      author: 'demo-user',
      email: 'demo@chronoleap.com',
      timestamp: new Date().toISOString(),
      changes: changes || {
        rows_added: Math.floor(Math.random() * 100),
        rows_deleted: Math.floor(Math.random() * 50),
        columns_added: Math.floor(Math.random() * 3),
        columns_deleted: Math.floor(Math.random() * 2),
        modifications: ['user changes']
      },
      stats: {
        total_rows: dataset.rows + Math.floor(Math.random() * 100) - Math.floor(Math.random() * 50),
        total_columns: dataset.columns + Math.floor(Math.random() * 3) - Math.floor(Math.random() * 2),
        file_size: dataset.size + Math.floor(Math.random() * 10000)
      }
    };

    commits.unshift(newCommit); // Add to beginning for chronological order

    // Update branch with latest commit
    const branchIndex = branches.findIndex(b => b.dataset_id === datasetId && b.name === branch);
    if (branchIndex !== -1) {
      branches[branchIndex].commit_hash = newCommit.hash;
      branches[branchIndex].last_commit = {
        hash: newCommit.hash,
        message: newCommit.message,
        author: newCommit.author,
        timestamp: newCommit.timestamp
      };
      branches[branchIndex].commits_ahead += 1;
    }

    logger.info(`Created commit for dataset ${datasetId}: ${message.trim()}`);

    res.status(201).json({
      success: true,
      message: 'Commit created successfully',
      commit: newCommit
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
 * GET /api/versions/:datasetId/data
 * Get actual dataset data for viewing
 */
router.get('/:datasetId/data', async (req: Request, res: Response) => {
  try {
    const { datasetId } = req.params;
    const { page = 1, limit = 100, branch = 'main', commit } = req.query;
    
    const dataset = datasets.find(d => d.id === datasetId);
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found'
      });
    }

    // Generate sample data based on dataset metadata
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const offset = (pageNum - 1) * limitNum;

    // Generate column names based on file type
    const columns = [];
    const columnTypes = ['string', 'number', 'date', 'boolean'];
    
    for (let i = 0; i < dataset.columns; i++) {
      const type = columnTypes[i % columnTypes.length];
      columns.push({
        name: `column_${i + 1}`,
        type,
        display_name: `Column ${i + 1}`
      });
    }

    // Generate sample rows
    const rows = [];
    const maxRows = Math.min(limitNum, dataset.rows - offset);
    
    for (let i = 0; i < maxRows; i++) {
      const row: any = { _id: offset + i + 1 };
      
      columns.forEach((col, index) => {
        switch (col.type) {
          case 'string':
            row[col.name] = `Sample Text ${Math.floor(Math.random() * 1000)}`;
            break;
          case 'number':
            row[col.name] = Math.round(Math.random() * 10000) / 100;
            break;
          case 'date':
            row[col.name] = new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
            break;
          case 'boolean':
            row[col.name] = Math.random() > 0.5;
            break;
        }
      });
      
      rows.push(row);
    }

    const response = {
      success: true,
      data: {
        rows,
        columns,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total_rows: dataset.rows,
          total_pages: Math.ceil(dataset.rows / limitNum),
          has_next: offset + limitNum < dataset.rows,
          has_prev: pageNum > 1
        },
        metadata: {
          dataset_id: datasetId,
          dataset_name: dataset.name,
          file_type: dataset.file_type,
          size: dataset.size,
          branch: branch,
          commit: commit || 'latest'
        }
      }
    };

    logger.info(`Fetched data for dataset ${datasetId}: page ${pageNum}, ${rows.length} rows`);

    res.json(response);
  } catch (error) {
    logger.error('Get dataset data error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dataset data',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * DELETE /api/versions/:datasetId/branches/:branchName
 * Delete a branch
 */
router.delete('/:datasetId/branches/:branchName', async (req: Request, res: Response) => {
  try {
    const { datasetId, branchName } = req.params;
    
    if (branchName === 'main') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete main branch'
      });
    }

    const branchIndex = branches.findIndex(b => b.dataset_id === datasetId && b.name === branchName);
    
    if (branchIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Branch not found'
      });
    }

    const deletedBranch = branches.splice(branchIndex, 1)[0];
    
    logger.info(`Deleted branch "${branchName}" for dataset: ${datasetId}`);

    res.json({
      success: true,
      message: 'Branch deleted successfully',
      branch: deletedBranch
    });
  } catch (error) {
    logger.error('Delete branch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete branch',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;

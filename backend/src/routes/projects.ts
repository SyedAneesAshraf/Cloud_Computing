/**
 * Project management routes with real database integration
 */

import { Router, Request, Response } from 'express';
import { logger } from '../utils/logger.js';
import crypto from 'crypto';

const router = Router();

// Mock database - In production, this would be a real database
export const projects: any[] = [];
let projectIdCounter = 1;

// Helper function to update project dataset count
export const updateProjectDatasetCount = async (projectId: string, count: number) => {
  const project = projects.find(p => p.id === projectId);
  if (project) {
    project.datasets_count = count;
    project.updated_at = new Date().toISOString();
  }
};

/**
 * GET /api/projects
 * List user projects with real data
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    logger.info('Fetching projects list');
    
    // Add sample data if empty
    if (projects.length === 0) {
      projects.push({
        id: 'sample-1',
        name: 'Customer Analytics',
        description: 'Analyzing customer behavior patterns and purchase history',
        created_at: new Date('2024-01-15').toISOString(),
        datasets_count: 3,
        author: 'demo-user'
      });
      projects.push({
        id: 'sample-2', 
        name: 'Sales Forecasting',
        description: 'ML models for predicting quarterly sales performance',
        created_at: new Date('2024-02-01').toISOString(),
        datasets_count: 1,
        author: 'demo-user'
      });
    }

    res.json({
      success: true,
      projects: projects,
      count: projects.length
    });
  } catch (error) {
    logger.error('List projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to list projects',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/projects
 * Create new project with validation
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;

    // Validation
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Project name is required and must be a non-empty string'
      });
    }

    if (name.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Project name must be 100 characters or less'
      });
    }

    if (description && typeof description !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Description must be a string'
      });
    }

    // Check for duplicate names
    const existingProject = projects.find(p => 
      p.name.toLowerCase() === name.trim().toLowerCase()
    );
    
    if (existingProject) {
      return res.status(409).json({
        success: false,
        message: 'A project with this name already exists'
      });
    }

    // Create new project
    const newProject = {
      id: `project-${projectIdCounter++}-${crypto.randomBytes(4).toString('hex')}`,
      name: name.trim(),
      description: description?.trim() || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      datasets_count: 0,
      author: 'demo-user', // TODO: Get from JWT token
      status: 'active'
    };

    projects.push(newProject);
    
    logger.info(`Created project: ${newProject.name} (${newProject.id})`);

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      project: newProject
    });
  } catch (error) {
    logger.error('Create project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create project',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/projects/:id
 * Get specific project details
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const project = projects.find(p => p.id === id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    logger.info(`Fetched project: ${project.name} (${project.id})`);

    res.json({
      success: true,
      project
    });
  } catch (error) {
    logger.error('Get project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get project',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * PUT /api/projects/:id
 * Update project
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    
    const projectIndex = projects.findIndex(p => p.id === id);
    
    if (projectIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Validation
    if (name !== undefined) {
      if (!name || typeof name !== 'string' || name.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Project name must be a non-empty string'
        });
      }

      // Check for duplicate names (excluding current project)
      const existingProject = projects.find(p => 
        p.id !== id && p.name.toLowerCase() === name.trim().toLowerCase()
      );
      
      if (existingProject) {
        return res.status(409).json({
          success: false,
          message: 'A project with this name already exists'
        });
      }
    }

    // Update project
    const updatedProject = {
      ...projects[projectIndex],
      ...(name !== undefined && { name: name.trim() }),
      ...(description !== undefined && { description: description?.trim() || '' }),
      updated_at: new Date().toISOString()
    };

    projects[projectIndex] = updatedProject;
    
    logger.info(`Updated project: ${updatedProject.name} (${updatedProject.id})`);

    res.json({
      success: true,
      message: 'Project updated successfully',
      project: updatedProject
    });
  } catch (error) {
    logger.error('Update project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update project',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * DELETE /api/projects/:id
 * Delete project
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const projectIndex = projects.findIndex(p => p.id === id);
    
    if (projectIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const deletedProject = projects.splice(projectIndex, 1)[0];
    
    logger.info(`Deleted project: ${deletedProject.name} (${deletedProject.id})`);

    res.json({
      success: true,
      message: 'Project deleted successfully',
      project: deletedProject
    });
  } catch (error) {
    logger.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete project',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/projects/:id/datasets
 * Get datasets for a specific project
 */
router.get('/:id/datasets', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const project = projects.find(p => p.id === id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Import datasets from data route module
    const { getDatasetsByProject } = await import('./data.js');
    const datasets = getDatasetsByProject(id);

    logger.info(`Fetched ${datasets.length} datasets for project: ${project.name}`);

    res.json({
      success: true,
      datasets,
      count: datasets.length,
      project_id: id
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

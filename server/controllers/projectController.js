import crypto from 'crypto';
import File from '../models/File.js';
import Note from '../models/Note.js';
import Project from '../models/Project.js';
import User from '../models/User.js';
import { isProjectMember, isProjectOwner } from '../utils/projectPermissions.js';

const populateProject = (query) =>
  query
    .populate('owner', 'name email')
    .populate('members.user', 'name email');

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
export const createProject = async (req, res, next) => {
  try {
    const { name, description, scope } = req.body;

    if (!name?.trim()) {
      res.status(400);
      throw new Error('Project name is required');
    }

    const project = await Project.create({
      name: name.trim(),
      description: description?.trim() || '',
      scope: scope?.trim() || '',
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'owner' }],
    });

    const populated = await populateProject(Project.findById(project._id));

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all projects where user is owner or member
// @route   GET /api/projects
// @access  Private
export const getProjects = async (req, res, next) => {
  try {
    const projects = await populateProject(
      Project.find({
        $or: [{ owner: req.user._id }, { 'members.user': req.user._id }],
      }).sort({ updatedAt: -1 })
    );

    res.status(200).json({
      success: true,
      message: 'Projects retrieved successfully',
      data: projects,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Private
export const getProjectById = async (req, res, next) => {
  try {
    const project = await populateProject(Project.findById(req.params.id));

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    if (!isProjectMember(project, req.user._id)) {
      res.status(403);
      throw new Error('Access denied. You are not a member of this project');
    }

    res.status(200).json({
      success: true,
      message: 'Project retrieved successfully',
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update project details (owner only)
// @route   PUT /api/projects/:id
// @access  Private
export const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    if (!isProjectOwner(project, req.user._id)) {
      res.status(403);
      throw new Error('Only the project owner can update project details');
    }

    const { name, description, scope } = req.body;

    if (name !== undefined) {
      if (!name.trim()) {
        res.status(400);
        throw new Error('Project name cannot be empty');
      }
      project.name = name.trim();
    }
    if (description !== undefined) {
      project.description = description.trim();
    }
    if (scope !== undefined) {
      project.scope = scope.trim();
    }

    await project.save();
    const populated = await populateProject(Project.findById(project._id));

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete project (owner only)
// @route   DELETE /api/projects/:id
// @access  Private
export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    if (!isProjectOwner(project, req.user._id)) {
      res.status(403);
      throw new Error('Only the project owner can delete this project');
    }

    await project.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Invite/add registered user to project by email (owner only)
// @route   POST /api/projects/:id/members
// @access  Private
export const addProjectMember = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email?.trim()) {
      res.status(400);
      throw new Error('Member email is required');
    }

    const project = await Project.findById(req.params.id);

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    if (!isProjectOwner(project, req.user._id)) {
      res.status(403);
      throw new Error('Only the project owner can invite members');
    }

    const targetUser = await User.findOne({ email: email.trim().toLowerCase() });

    if (!targetUser) {
      res.status(404);
      throw new Error('No registered user found with that email');
    }

    if (isProjectMember(project, targetUser._id)) {
      res.status(409);
      throw new Error('User is already a member of this project');
    }

    project.members.push({ user: targetUser._id, role: 'member' });
    await project.save();

    const populated = await populateProject(Project.findById(project._id));

    res.status(200).json({
      success: true,
      message: `${targetUser.name} added to project`,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a member from project (owner only)
// @route   DELETE /api/projects/:id/members/:userId
// @access  Private
export const removeProjectMember = async (req, res, next) => {
  try {
    const { id, userId } = req.params;
    const project = await Project.findById(id);

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    if (!isProjectOwner(project, req.user._id)) {
      res.status(403);
      throw new Error('Only the project owner can remove members');
    }

    if (String(project.owner) === String(userId)) {
      res.status(400);
      throw new Error('Project owner cannot be removed');
    }

    const exists = project.members.some((m) => String(m.user) === String(userId));
    if (!exists) {
      res.status(404);
      throw new Error('Member not found in this project');
    }

    project.members = project.members.filter((m) => String(m.user) !== String(userId));
    await project.save();

    const populated = await populateProject(Project.findById(project._id));

    res.status(200).json({
      success: true,
      message: 'Member removed from project',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Enable public sharing for a project (owner only)
// @route   POST /api/projects/:id/share
// @access  Private
export const enablePublicSharing = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    if (!isProjectOwner(project, req.user._id)) {
      res.status(403);
      throw new Error('Only the project owner can manage public sharing');
    }

    if (!project.shareToken) {
      project.shareToken = crypto.randomBytes(16).toString('hex');
    }
    project.isPublic = true;
    await project.save();

    res.status(200).json({
      success: true,
      message: 'Public sharing enabled',
      data: {
        isPublic: project.isPublic,
        shareToken: project.shareToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Disable public sharing for a project (owner only)
// @route   DELETE /api/projects/:id/share
// @access  Private
export const disablePublicSharing = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    if (!isProjectOwner(project, req.user._id)) {
      res.status(403);
      throw new Error('Only the project owner can manage public sharing');
    }

    project.isPublic = false;
    project.shareToken = null;
    await project.save();

    res.status(200).json({
      success: true,
      message: 'Public sharing disabled',
      data: {
        isPublic: false,
        shareToken: null,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get read-only public project by share token
// @route   GET /api/public/projects/:token
// @access  Public
export const getPublicProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      shareToken: req.params.token,
      isPublic: true,
    }).populate('owner', 'name');

    if (!project) {
      res.status(404);
      throw new Error('Public project not found or sharing is disabled');
    }

    const [notes, files] = await Promise.all([
      Note.find({ project: project._id })
        .select('title content updatedAt')
        .sort({ updatedAt: -1 }),
      File.find({ project: project._id })
        .select('originalName fileUrl fileType fileSize createdAt')
        .sort({ createdAt: -1 }),
    ]);

    res.status(200).json({
      success: true,
      message: 'Public project retrieved successfully',
      data: {
        _id: project._id,
        name: project.name,
        description: project.description,
        scope: project.scope,
        ownerName: project.owner?.name || 'Owner',
        updatedAt: project.updatedAt,
        notes,
        files,
      },
    });
  } catch (error) {
    next(error);
  }
};

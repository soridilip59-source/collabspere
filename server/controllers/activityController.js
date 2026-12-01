import mongoose from 'mongoose';
import Activity from '../models/Activity.js';
import File from '../models/File.js';
import Note from '../models/Note.js';
import Project from '../models/Project.js';
import { isProjectMember } from '../utils/projectPermissions.js';

// @desc    Get project contribution analytics
// @route   GET /api/projects/:id/analytics
// @access  Private (Project members)
export const getProjectAnalytics = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).populate(
      'members.user',
      'name email'
    );

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    if (!isProjectMember(project, req.user._id)) {
      res.status(403);
      throw new Error('Access denied. You are not a member of this project');
    }

    const projectObjectId = new mongoose.Types.ObjectId(project._id);

    const [totalNotes, totalFiles, noteCounts, fileCounts] = await Promise.all([
      Note.countDocuments({ project: projectObjectId }),
      File.countDocuments({ project: projectObjectId }),
      Note.aggregate([
        { $match: { project: projectObjectId } },
        { $group: { _id: '$createdBy', count: { $sum: 1 } } },
      ]),
      File.aggregate([
        { $match: { project: projectObjectId } },
        { $group: { _id: '$uploadedBy', count: { $sum: 1 } } },
      ]),
    ]);

    const noteMap = new Map(noteCounts.map((n) => [String(n._id), n.count]));
    const fileMap = new Map(fileCounts.map((f) => [String(f._id), f.count]));

    const members = (project.members || []).map((m) => {
      const userObj = m.user || {};
      const userId = String(userObj._id || m.user);
      return {
        userId,
        name: userObj.name || 'Member',
        role: m.role,
        notesCreated: noteMap.get(userId) || 0,
        filesUploaded: fileMap.get(userId) || 0,
      };
    });

    res.status(200).json({
      success: true,
      message: 'Project analytics retrieved successfully',
      data: {
        totalNotes,
        totalFiles,
        members,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent project activities
// @route   GET /api/projects/:id/activities
// @access  Private (Project members)
export const getProjectActivities = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    if (!isProjectMember(project, req.user._id)) {
      res.status(403);
      throw new Error('Access denied. You are not a member of this project');
    }

    const activities = await Activity.find({ project: project._id })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(30);

    res.status(200).json({
      success: true,
      message: 'Project activities retrieved successfully',
      data: activities,
    });
  } catch (error) {
    next(error);
  }
};

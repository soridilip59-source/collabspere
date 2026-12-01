import Note from '../models/Note.js';
import Project from '../models/Project.js';
import Activity from '../models/Activity.js';
import { isProjectMember } from '../utils/projectPermissions.js';

// @desc    Create a note in a project
// @route   POST /api/projects/:id/notes
// @access  Private (Project members)
export const createNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;

    if (!title?.trim()) {
      res.status(400);
      throw new Error('Note title is required');
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    if (!isProjectMember(project, req.user._id)) {
      res.status(403);
      throw new Error('Access denied. You are not a member of this project');
    }

    const note = await Note.create({
      project: project._id,
      title: title.trim(),
      content: content ?? '',
      createdBy: req.user._id,
    });

    await Activity.create({
      project: project._id,
      user: req.user._id,
      action: 'NOTE_CREATED',
      targetType: 'note',
      targetId: note._id,
    });

    const populated = await Note.findById(note._id).populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Note created successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all notes for a project
// @route   GET /api/projects/:id/notes
// @access  Private (Project members)
export const getProjectNotes = async (req, res, next) => {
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

    const notes = await Note.find({ project: project._id })
      .populate('createdBy', 'name email')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Notes retrieved successfully',
      data: notes,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single note by ID
// @route   GET /api/notes/:id
// @access  Private (Project members)
export const getNoteById = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id).populate('createdBy', 'name email');
    if (!note) {
      res.status(404);
      throw new Error('Note not found');
    }

    const project = await Project.findById(note.project);
    if (!project || !isProjectMember(project, req.user._id)) {
      res.status(403);
      throw new Error('Access denied. You are not a member of this project');
    }

    res.status(200).json({
      success: true,
      message: 'Note retrieved successfully',
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a note
// @route   PUT /api/notes/:id
// @access  Private (Project members)
export const updateNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      res.status(404);
      throw new Error('Note not found');
    }

    const project = await Project.findById(note.project);
    if (!project || !isProjectMember(project, req.user._id)) {
      res.status(403);
      throw new Error('Access denied. You are not a member of this project');
    }

    const { title, content } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        res.status(400);
        throw new Error('Note title cannot be empty');
      }
      note.title = title.trim();
    }

    if (content !== undefined) {
      note.content = content;
    }

    await note.save();

    await Activity.create({
      project: note.project,
      user: req.user._id,
      action: 'NOTE_UPDATED',
      targetType: 'note',
      targetId: note._id,
    });
    const populated = await Note.findById(note._id).populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Note updated successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a note
// @route   DELETE /api/notes/:id
// @access  Private (Project members)
export const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      res.status(404);
      throw new Error('Note not found');
    }

    const project = await Project.findById(note.project);
    if (!project || !isProjectMember(project, req.user._id)) {
      res.status(403);
      throw new Error('Access denied. You are not a member of this project');
    }

    await Activity.create({
      project: note.project,
      user: req.user._id,
      action: 'NOTE_DELETED',
      targetType: 'note',
      targetId: note._id,
    });

    await note.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

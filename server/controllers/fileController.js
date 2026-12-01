import path from 'path';
import { configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import Activity from '../models/Activity.js';
import File from '../models/File.js';
import Project from '../models/Project.js';
import { isProjectMember, isProjectOwner } from '../utils/projectPermissions.js';

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg']);

const uploadBufferToCloudinary = (cloudinary, file, resourceType) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'collabsphere',
        resource_type: resourceType,
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(file.buffer);
  });

// @desc    Upload a file to a project
// @route   POST /api/projects/:id/files
// @access  Private (Project members)
export const uploadFile = async (req, res, next) => {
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

    if (!req.file) {
      res.status(400);
      throw new Error('Please select a file to upload');
    }

    if (!isCloudinaryConfigured()) {
      res.status(503);
      throw new Error('Cloudinary is not configured on the server');
    }

    const cloudinary = configureCloudinary();
    const ext = path.extname(req.file.originalname || '').toLowerCase();
    const resourceType = IMAGE_EXTENSIONS.has(ext) ? 'image' : 'raw';

    const uploaded = await uploadBufferToCloudinary(cloudinary, req.file, resourceType);

    const fileDoc = await File.create({
      project: project._id,
      originalName: req.file.originalname,
      fileUrl: uploaded.secure_url,
      publicId: uploaded.public_id || '',
      resourceType,
      fileType: req.file.mimetype || ext,
      fileSize: req.file.size,
      uploadedBy: req.user._id,
    });

    await Activity.create({
      project: project._id,
      user: req.user._id,
      action: 'FILE_UPLOADED',
      targetType: 'file',
      targetId: fileDoc._id,
    });

    const populated = await File.findById(fileDoc._id).populate('uploadedBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all files for a project
// @route   GET /api/projects/:id/files
// @access  Private (Project members)
export const getProjectFiles = async (req, res, next) => {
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

    const files = await File.find({ project: project._id })
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Files retrieved successfully',
      data: files,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Fetch text preview content for a non-image file
// @route   GET /api/files/:id/preview
// @access  Private (Project members)
export const getFilePreview = async (req, res, next) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) {
      res.status(404);
      throw new Error('File not found');
    }

    const project = await Project.findById(file.project);
    if (!project || !isProjectMember(project, req.user._id)) {
      res.status(403);
      throw new Error('Access denied. You are not a member of this project');
    }

    if (file.resourceType === 'image') {
      return res.status(200).json({
        success: true,
        message: 'Image preview URL retrieved',
        data: { isImage: true, fileUrl: file.fileUrl },
      });
    }

    const response = await fetch(file.fileUrl, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) {
      res.status(502);
      throw new Error('Unable to fetch file content for preview');
    }

    const text = await response.text();
    res.status(200).json({
      success: true,
      message: 'File preview retrieved',
      data: { isImage: false, content: text },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a file
// @route   DELETE /api/files/:id
// @access  Private (Project owner or uploader)
export const deleteFile = async (req, res, next) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) {
      res.status(404);
      throw new Error('File not found');
    }

    const project = await Project.findById(file.project);
    if (!project || !isProjectMember(project, req.user._id)) {
      res.status(403);
      throw new Error('Access denied. You are not a member of this project');
    }

    const canDelete =
      isProjectOwner(project, req.user._id) ||
      String(file.uploadedBy) === String(req.user._id);

    if (!canDelete) {
      res.status(403);
      throw new Error('Only the project owner or file uploader can delete this file');
    }

    if (file.publicId && isCloudinaryConfigured()) {
      const cloudinary = configureCloudinary();
      await cloudinary.uploader
        .destroy(file.publicId, { resource_type: file.resourceType || 'raw' })
        .catch(() => null);
    }

    await Activity.create({
      project: file.project,
      user: req.user._id,
      action: 'FILE_DELETED',
      targetType: 'file',
      targetId: file._id,
    });

    await file.deleteOne();

    res.status(200).json({
      success: true,
      message: 'File deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

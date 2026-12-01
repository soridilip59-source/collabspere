import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as fileService from '../services/fileService';
import * as projectService from '../services/projectService';

const formatBytes = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function Files() {
  const { id: projectId } = useParams();

  const [project, setProject] = useState(null);
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const [uploadTarget, setUploadTarget] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([
      projectService.getProjectById(projectId),
      fileService.getProjectFiles(projectId),
    ])
      .then(([projRes, filesRes]) => {
        if (!active) return;
        setProject(projRes.data);
        setFiles(filesRes.data || []);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load project files.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadTarget) {
      setError('Please choose a file first.');
      return;
    }

    setError('');
    setFeedback('');
    setUploading(true);

    try {
      const res = await fileService.uploadFile(projectId, uploadTarget);
      setFiles((prev) => [res.data, ...prev]);
      setUploadTarget(null);
      e.target.reset();
      setFeedback('File uploaded successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload file.');
    } finally {
      setUploading(false);
    }
  };

  const handlePreview = async (file) => {
    setSelectedFile(file);
    setPreviewData(null);
    setPreviewLoading(true);
    setError('');

    try {
      const res = await fileService.getFilePreview(file._id);
      setPreviewData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load file preview.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleDelete = async (fileId) => {
    if (!window.confirm('Delete this file?')) return;
    setError('');
    setFeedback('');

    try {
      await fileService.deleteFile(fileId);
      setFiles((prev) => prev.filter((f) => f._id !== fileId));
      if (selectedFile?._id === fileId) {
        setSelectedFile(null);
        setPreviewData(null);
      }
      setFeedback('File deleted.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete file.');
    }
  };

  if (loading) {
    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 text-slate-500">
        Loading project files...
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <Link to={`/projects/${projectId}`} className="text-sm text-indigo-600 hover:text-indigo-500 font-medium">
          &larr; Back to {project?.name || 'Project'}
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 mt-1 decoder-reveal">Project Files</h1>
        <p className="text-sm text-slate-500">
          Supported formats: .js, .py, .html, .css, .json, .md, .txt, .png, .jpg, .jpeg (max 5 MB).
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}
      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {feedback}
        </div>
      )}

      {/* Upload Form */}
      <section className="rounded-2xl p-6 card-static">
        <form onSubmit={handleUpload} className="flex flex-col sm:flex-row sm:items-center gap-4">
          <input
            type="file"
            onChange={(e) => setUploadTarget(e.target.files?.[0] || null)}
            className="flex-1 text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border file:border-slate-200 file:text-sm file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100 cursor-pointer"
          />
          <button
            type="submit"
            disabled={uploading}
            className="px-5 py-2.5 rounded-xl gradient-btn disabled:opacity-60 text-sm font-semibold cursor-pointer"
          >
            {uploading ? 'Uploading...' : 'Upload File'}
          </button>
        </form>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* File List */}
        <section className="rounded-2xl p-6 space-y-3 card-static">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Uploaded Files ({files.length})
          </h2>

          {files.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">No files uploaded yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {files.map((file) => (
                <li key={file._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{file.originalName}</p>
                    <p className="text-xs text-slate-500">
                      {formatBytes(file.fileSize)} &middot; By {file.uploadedBy?.name || 'Member'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => handlePreview(file)}
                      className="text-indigo-600 hover:text-indigo-500 cursor-pointer"
                    >
                      Preview
                    </button>
                    <a
                      href={file.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      download={file.originalName}
                      className="text-teal-600 hover:text-teal-500"
                    >
                      Download
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(file._id)}
                      className="text-rose-600 hover:text-rose-500 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Preview Panel */}
        <section className="rounded-2xl p-6 flex flex-col card-static">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">
            {selectedFile ? `Preview: ${selectedFile.originalName}` : 'File Preview'}
          </h2>

          <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 p-4 min-h-[20rem] max-h-[34rem] overflow-auto">
            {previewLoading ? (
              <p className="text-sm text-slate-500">Loading preview...</p>
            ) : !selectedFile ? (
              <p className="text-sm text-slate-400 italic">
                Select &ldquo;Preview&rdquo; on any file to inspect its contents.
              </p>
            ) : previewData?.isImage ? (
              <img
                src={previewData.fileUrl}
                alt={selectedFile.originalName}
                className="max-w-full rounded-lg mx-auto"
              />
            ) : (
              <pre className="text-xs font-mono text-slate-800 whitespace-pre-wrap break-words">
                {previewData?.content ?? ''}
              </pre>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

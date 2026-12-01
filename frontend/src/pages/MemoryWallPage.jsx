import { useCallback, useEffect, useState } from 'react';
import {
  Images,
  Plus,
  Calendar,
  MapPin,
  Tag,
  Trash2,
  Pencil,
  Check,
  X,
  UploadCloud,
  RefreshCw,
  AlertTriangle,
  Sparkles,
  Database,
} from 'lucide-react';
import {
  createMemory,
  deleteMemory,
  fetchMemories,
  updateMemory,
} from '../api/memoriesApi';
import './MemoryWallPage.css';

const ACCEPTED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function validateMemoryForm({ file, caption, date, location }, requireImage) {
  if (requireImage && !file) {
    return 'Please select a photo to upload.';
  }
  if (file) {
    if (!ACCEPTED_MIME_TYPES.has(file.type.toLowerCase())) {
      return 'Unsupported image format. Please choose JPG, PNG, WEBP, or GIF.';
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return 'Photo must be 5 MB or smaller.';
    }
  }
  if (!caption.trim()) {
    return 'Please enter a caption for this memory.';
  }
  if (caption.trim().length > 300) {
    return 'Caption must be 300 characters or fewer.';
  }
  if (!date) {
    return 'Please choose a date.';
  }
  if (!location.trim()) {
    return 'Please enter a location.';
  }
  return '';
}

export default function MemoryWallPage({ partnerPair }) {
  const defaultLocation = partnerPair?.participant1?.location || '';

  const [memories, setMemories] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [date, setDate] = useState(getTodayDateString);
  const [location, setLocation] = useState(defaultLocation);
  const [tagsInput, setTagsInput] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({
    caption: '',
    date: '',
    location: '',
    tags: '',
  });
  const [editError, setEditError] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [actionMessage, setActionMessage] = useState('');

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchMemories();
      setMemories(data.memories || []);
      setMeta(data.meta || null);
    } catch (err) {
      setLoadError(
        err.response?.data?.message ||
          err.message ||
          'Unable to load memories from the backend server.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const resetForm = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPhotoFile(null);
    setPreviewUrl('');
    setCaption('');
    setDate(getTodayDateString());
    setLocation(defaultLocation);
    setTagsInput('');
    setFormError('');
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setFormError('');
    if (!file) {
      setPhotoFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
      return;
    }

    if (!ACCEPTED_MIME_TYPES.has(file.type.toLowerCase())) {
      setFormError(
        'Unsupported image format. Please choose JPG, PNG, WEBP, or GIF.'
      );
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setFormError('Photo exceeds the 5 MB limit. Please pick a smaller file.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPhotoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleCreateSubmit = async (event) => {
    event.preventDefault();
    const validationError = validateMemoryForm(
      { file: photoFile, caption, date, location },
      true
    );
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await createMemory({
        file: photoFile,
        caption: caption.trim(),
        date,
        location: location.trim(),
        tags: tagsInput,
      });
      resetForm();
      setShowForm(false);
      setActionMessage('Memory added to the wall!');
      await loadGallery();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          err.message ||
          'Failed to upload memory.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startEditing = (memory) => {
    setEditingId(memory.id);
    setConfirmDeleteId(null);
    setEditError('');
    setEditValues({
      caption: memory.caption,
      date: memory.date,
      location: memory.location,
      tags: (memory.tags || []).join(', '),
    });
  };

  const handleSaveEdit = async (id) => {
    const validationError = validateMemoryForm(editValues, false);
    if (validationError) {
      setEditError(validationError);
      return;
    }

    setSavingEdit(true);
    setEditError('');
    try {
      await updateMemory(id, {
        caption: editValues.caption.trim(),
        date: editValues.date,
        location: editValues.location.trim(),
        tags: editValues.tags,
      });
      setEditingId(null);
      setActionMessage('Memory updated.');
      await loadGallery();
    } catch (err) {
      setEditError(
        err.response?.data?.message ||
          err.message ||
          'Failed to update memory.'
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteMemory = async (id) => {
    setDeletingId(id);
    setActionMessage('');
    try {
      await deleteMemory(id);
      setConfirmDeleteId(null);
      setActionMessage('Memory deleted.');
      await loadGallery();
    } catch (err) {
      setLoadError(
        err.response?.data?.message ||
          err.message ||
          'Failed to delete memory.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const usingLocalFallback =
    meta &&
    (meta.imageStorageMode !== 'cloudinary' ||
      meta.persistenceMode !== 'mongodb');

  return (
    <div className="memories-page">
      <div className="container memories-container">
        <header className="memories-header animate-fade-up">
          <div>
            <div className="memories-pill">
              <Images size={15} />
              <span>Phase 6 · Weekend Memory Wall</span>
            </div>
            <h1>Captured Weekend Moments</h1>
            <p className="memories-subtitle">
              Save your favourite weekend photos, captions, dates, locations, and
              highlights in one cozy gallery.
            </p>
          </div>

          <div className="memories-header-actions">
            <button
              type="button"
              className="mem-btn-secondary"
              onClick={loadGallery}
              disabled={loading}
              aria-label="Refresh memory gallery"
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              className="mem-btn-primary"
              onClick={() => {
                setShowForm((prev) => !prev);
                setFormError('');
              }}
            >
              {showForm ? <X size={17} /> : <Plus size={17} />}
              <span>{showForm ? 'Close Form' : 'Add Memory'}</span>
            </button>
          </div>
        </header>

        {meta && (
          <div className="storage-status-bar animate-fade-up">
            <span className="storage-chip">
              <Database size={14} />
              <span>
                Metadata:{' '}
                <b>
                  {meta.persistenceMode === 'mongodb'
                    ? 'MongoDB Atlas'
                    : 'Local Dev JSON Fallback'}
                </b>
              </span>
            </span>
            <span className="storage-chip">
              <UploadCloud size={14} />
              <span>
                Photos:{' '}
                <b>
                  {meta.imageStorageMode === 'cloudinary'
                    ? 'Cloudinary Cloud'
                    : 'Local Dev (/uploads) Fallback'}
                </b>
              </span>
            </span>
            {usingLocalFallback && (
              <span className="storage-hint">
                Add credentials in <code>backend/.env</code> anytime to switch
                to MongoDB Atlas &amp; Cloudinary.
              </span>
            )}
          </div>
        )}

        {actionMessage && (
          <div className="mem-toast" role="status">
            <Sparkles size={16} />
            <span>{actionMessage}</span>
          </div>
        )}

        {showForm && (
          <section className="add-memory-card animate-fade-up">
            <div className="add-memory-head">
              <h2>Add a New Memory</h2>
              <p>Accepted formats: JPG, PNG, WEBP, GIF · Max size 5 MB</p>
            </div>

            {formError && (
              <div className="mem-error-box" role="alert">
                <AlertTriangle size={16} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="add-memory-form" noValidate>
              <div className="upload-column">
                <label className="upload-dropzone" htmlFor="memory-photo-input">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Selected memory preview"
                      className="upload-preview-img"
                    />
                  ) : (
                    <div className="upload-placeholder">
                      <UploadCloud size={32} />
                      <strong>Click to choose a photo</strong>
                      <span>JPG, PNG, WEBP or GIF up to 5 MB</span>
                    </div>
                  )}
                </label>
                <input
                  id="memory-photo-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  className="sr-only-input"
                />
                {photoFile && (
                  <p className="selected-file-name">
                    Selected: <b>{photoFile.name}</b> (
                    {(photoFile.size / (1024 * 1024)).toFixed(2)} MB)
                  </p>
                )}
              </div>

              <div className="fields-column">
                <div className="mem-field">
                  <label htmlFor="memory-caption">Caption *</label>
                  <textarea
                    id="memory-caption"
                    rows="3"
                    maxLength={300}
                    placeholder="e.g., Sunset chai & laughter after exploring the fort trail"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                  />
                </div>

                <div className="mem-field-row">
                  <div className="mem-field">
                    <label htmlFor="memory-date">Date *</label>
                    <input
                      id="memory-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </div>

                  <div className="mem-field">
                    <label htmlFor="memory-location">Location *</label>
                    <input
                      id="memory-location"
                      type="text"
                      maxLength={120}
                      placeholder="e.g., Cubbon Park, Bengaluru"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>
                </div>

                <div className="mem-field">
                  <label htmlFor="memory-tags">
                    Highlights / Tags (optional, comma-separated)
                  </label>
                  <input
                    id="memory-tags"
                    type="text"
                    placeholder="e.g., Sunset, Coffee, Candid"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                  />
                </div>

                <div className="add-form-actions">
                  <button
                    type="button"
                    className="mem-btn-secondary"
                    onClick={() => {
                      resetForm();
                      setShowForm(false);
                    }}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="mem-btn-primary"
                    disabled={submitting}
                  >
                    <UploadCloud size={16} />
                    <span>{submitting ? 'Uploading...' : 'Save Memory'}</span>
                  </button>
                </div>
              </div>
            </form>
          </section>
        )}

        {loadError && (
          <div className="mem-error-panel" role="alert">
            <AlertTriangle size={20} />
            <div>
              <strong>Could not load memories</strong>
              <p>{loadError}</p>
            </div>
            <button
              type="button"
              className="mem-btn-secondary"
              onClick={loadGallery}
            >
              Retry
            </button>
          </div>
        )}

        {loading && (
          <div className="gallery-grid" aria-busy="true">
            {[1, 2, 3].map((n) => (
              <div key={n} className="memory-skeleton-card">
                <div className="skeleton-img" />
                <div className="skeleton-line short" />
                <div className="skeleton-line" />
              </div>
            ))}
          </div>
        )}

        {!loading && !loadError && memories.length === 0 && (
          <div className="memories-empty-card animate-fade-up">
            <div className="empty-orb">
              <Images size={30} />
            </div>
            <h2>No Weekend Memories Yet</h2>
            <p>
              Upload your first snapshot with a caption, date, and location to
              kick off your shared weekend gallery.
            </p>
            <button
              type="button"
              className="mem-btn-primary"
              onClick={() => setShowForm(true)}
            >
              <Plus size={17} />
              <span>Add First Memory</span>
            </button>
          </div>
        )}

        {!loading && memories.length > 0 && (
          <section className="gallery-grid" aria-label="Memory gallery">
            {memories.map((memory) => {
              const isEditing = editingId === memory.id;
              const isConfirmingDelete = confirmDeleteId === memory.id;

              return (
                <article key={memory.id} className="memory-card animate-fade-up">
                  <div className="memory-image-wrap">
                    <img src={memory.imageUrl} alt={memory.caption} loading="lazy" />
                    <span className="memory-storage-badge">
                      {memory.storageProvider === 'cloudinary'
                        ? 'Cloudinary'
                        : 'Local Dev'}
                    </span>
                  </div>

                  <div className="memory-card-body">
                    {isEditing ? (
                      <div className="edit-memory-box">
                        {editError && (
                          <div className="mem-error-box" role="alert">
                            <AlertTriangle size={14} />
                            <span>{editError}</span>
                          </div>
                        )}

                        <textarea
                          rows="2"
                          maxLength={300}
                          value={editValues.caption}
                          onChange={(e) =>
                            setEditValues((prev) => ({
                              ...prev,
                              caption: e.target.value,
                            }))
                          }
                          aria-label="Edit caption"
                        />

                        <div className="edit-inline-row">
                          <input
                            type="date"
                            value={editValues.date}
                            onChange={(e) =>
                              setEditValues((prev) => ({
                                ...prev,
                                date: e.target.value,
                              }))
                            }
                            aria-label="Edit date"
                          />
                          <input
                            type="text"
                            maxLength={120}
                            value={editValues.location}
                            onChange={(e) =>
                              setEditValues((prev) => ({
                                ...prev,
                                location: e.target.value,
                              }))
                            }
                            placeholder="Location"
                            aria-label="Edit location"
                          />
                        </div>

                        <input
                          type="text"
                          value={editValues.tags}
                          onChange={(e) =>
                            setEditValues((prev) => ({
                              ...prev,
                              tags: e.target.value,
                            }))
                          }
                          placeholder="Highlights (comma-separated)"
                          aria-label="Edit highlights"
                        />

                        <div className="edit-actions-row">
                          <button
                            type="button"
                            className="card-action-btn"
                            onClick={() => setEditingId(null)}
                            disabled={savingEdit}
                          >
                            <X size={14} /> Cancel
                          </button>
                          <button
                            type="button"
                            className="card-action-btn action-save"
                            onClick={() => handleSaveEdit(memory.id)}
                            disabled={savingEdit}
                          >
                            <Check size={14} />{' '}
                            {savingEdit ? 'Saving...' : 'Save'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="memory-meta-row">
                          <span className="meta-pill">
                            <Calendar size={13} />
                            <span>{formatDisplayDate(memory.date)}</span>
                          </span>
                          <span className="meta-pill">
                            <MapPin size={13} />
                            <span>{memory.location}</span>
                          </span>
                        </div>

                        <p className="memory-caption">{memory.caption}</p>

                        {memory.tags?.length > 0 && (
                          <div className="memory-tags-row">
                            {memory.tags.map((tag) => (
                              <span key={tag} className="memory-tag">
                                <Tag size={11} />
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="memory-card-actions">
                          {isConfirmingDelete ? (
                            <div className="delete-confirm-bar">
                              <span>Delete this memory?</span>
                              <div>
                                <button
                                  type="button"
                                  className="card-action-btn"
                                  onClick={() => setConfirmDeleteId(null)}
                                  disabled={deletingId === memory.id}
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  className="card-action-btn action-danger"
                                  onClick={() => handleDeleteMemory(memory.id)}
                                  disabled={deletingId === memory.id}
                                >
                                  {deletingId === memory.id
                                    ? 'Deleting...'
                                    : 'Confirm'}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="card-action-btn"
                                onClick={() => startEditing(memory)}
                              >
                                <Pencil size={14} />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                className="card-action-btn action-danger-outline"
                                onClick={() => {
                                  setConfirmDeleteId(memory.id);
                                  setEditingId(null);
                                }}
                              >
                                <Trash2 size={14} />
                                <span>Delete</span>
                              </button>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
}

import { getDatabaseStatus } from '../config/db.js';
import {
  deleteStoredMemoryImage,
  getImageStorageMode,
  storeMemoryImage,
} from '../services/storageService.js';
import {
  createMemoryRecord,
  deleteMemoryRecord,
  getPersistenceMode,
  listMemories,
  updateMemoryRecord,
} from '../services/memoryRepository.js';

function parseTags(rawTags) {
  if (!rawTags) return [];

  let list = [];
  if (Array.isArray(rawTags)) {
    list = rawTags;
  } else if (typeof rawTags === 'string') {
    const trimmed = rawTags.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        list = Array.isArray(parsed) ? parsed : trimmed.split(',');
      } catch {
        list = trimmed.split(',');
      }
    } else {
      list = trimmed.split(',');
    }
  }

  const seen = new Set();
  const cleaned = [];
  for (const tag of list) {
    const label = String(tag).trim();
    const key = label.toLowerCase();
    if (label && !seen.has(key) && cleaned.length < 8) {
      seen.add(key);
      cleaned.push(label);
    }
  }
  return cleaned;
}

function validateMemoryFields({ caption, date, location }) {
  const cleanCaption = String(caption || '').trim();
  const cleanDate = String(date || '').trim();
  const cleanLocation = String(location || '').trim();

  if (!cleanCaption) {
    return { error: 'Caption is required.' };
  }
  if (cleanCaption.length > 300) {
    return { error: 'Caption must be 300 characters or fewer.' };
  }
  if (!cleanDate || !/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
    return { error: 'A valid date (YYYY-MM-DD) is required.' };
  }
  if (!cleanLocation) {
    return { error: 'Location is required.' };
  }
  if (cleanLocation.length > 120) {
    return { error: 'Location must be 120 characters or fewer.' };
  }

  return {
    data: {
      caption: cleanCaption,
      date: cleanDate,
      location: cleanLocation,
    },
  };
}

function buildMeta() {
  return {
    persistenceMode: getPersistenceMode(),
    imageStorageMode: getImageStorageMode(),
    databaseStatus: getDatabaseStatus(),
  };
}

export async function getMemories(_req, res) {
  try {
    const memories = await listMemories();
    res.json({
      memories,
      meta: buildMeta(),
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to load memories.',
      meta: buildMeta(),
    });
  }
}

export async function createMemory(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: 'A photo file is required.',
      });
    }

    const validation = validateMemoryFields(req.body);
    if (validation.error) {
      return res.status(400).json({ message: validation.error });
    }

    const tags = parseTags(req.body.tags);
    const storedImage = await storeMemoryImage(req.file);

    try {
      const memory = await createMemoryRecord({
        ...storedImage,
        ...validation.data,
        tags,
      });

      return res.status(201).json({
        memory,
        meta: buildMeta(),
      });
    } catch (dbErr) {
      // Clean up the uploaded image if saving metadata failed
      await deleteStoredMemoryImage(storedImage).catch(() => {});
      throw dbErr;
    }
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to save memory.',
    });
  }
}

export async function updateMemory(req, res) {
  try {
    const { id } = req.params;
    const validation = validateMemoryFields(req.body);
    if (validation.error) {
      return res.status(400).json({ message: validation.error });
    }

    const tags = parseTags(req.body.tags);
    const updated = await updateMemoryRecord(id, {
      ...validation.data,
      tags,
    });

    if (!updated) {
      return res.status(404).json({ message: 'Memory not found.' });
    }

    return res.json({
      memory: updated,
      meta: buildMeta(),
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to update memory.',
    });
  }
}

export async function deleteMemory(req, res) {
  try {
    const { id } = req.params;
    const deleted = await deleteMemoryRecord(id);

    if (!deleted) {
      return res.status(404).json({ message: 'Memory not found.' });
    }

    await deleteStoredMemoryImage(deleted).catch((err) => {
      console.error('Failed to remove stored image:', err.message);
    });

    return res.json({
      deletedId: deleted.id,
      message: 'Memory deleted.',
      meta: buildMeta(),
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to delete memory.',
    });
  }
}

import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import Memory from '../models/Memory.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_DB_FILE = path.resolve(__dirname, '../../data/memories.local.json');

export function getPersistenceMode() {
  if (mongoose.connection.readyState === 1) {
    return 'mongodb';
  }
  if (process.env.MONGODB_URI?.trim()) {
    return 'mongodb_unavailable';
  }
  return 'local_fallback';
}

function assertDatabaseAvailableOrFallback() {
  const mode = getPersistenceMode();
  if (mode === 'mongodb_unavailable') {
    const err = new Error(
      'MongoDB is configured (MONGODB_URI) but currently disconnected.'
    );
    err.statusCode = 503;
    throw err;
  }
  return mode;
}

async function readLocalMemories() {
  try {
    const raw = await fs.readFile(LOCAL_DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeLocalMemories(items) {
  await fs.mkdir(path.dirname(LOCAL_DB_FILE), { recursive: true });
  await fs.writeFile(LOCAL_DB_FILE, JSON.stringify(items, null, 2), 'utf8');
}

function sortNewestFirst(items) {
  return [...items].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export async function listMemories() {
  const mode = assertDatabaseAvailableOrFallback();

  if (mode === 'mongodb') {
    const docs = await Memory.find().sort({ date: -1, createdAt: -1 });
    return docs.map((doc) => doc.toJSON());
  }

  const localItems = await readLocalMemories();
  return sortNewestFirst(localItems);
}

export async function createMemoryRecord(payload) {
  const mode = assertDatabaseAvailableOrFallback();

  if (mode === 'mongodb') {
    const created = await Memory.create(payload);
    return created.toJSON();
  }

  const items = await readLocalMemories();
  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    ...payload,
    createdAt: now,
    updatedAt: now,
  };
  items.push(record);
  await writeLocalMemories(items);
  return record;
}

export async function updateMemoryRecord(id, updates) {
  const mode = assertDatabaseAvailableOrFallback();

  if (mode === 'mongodb') {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    const updated = await Memory.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    return updated ? updated.toJSON() : null;
  }

  const items = await readLocalMemories();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const updated = {
    ...items[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  items[index] = updated;
  await writeLocalMemories(items);
  return updated;
}

export async function deleteMemoryRecord(id) {
  const mode = assertDatabaseAvailableOrFallback();

  if (mode === 'mongodb') {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    const deleted = await Memory.findByIdAndDelete(id);
    return deleted ? deleted.toJSON() : null;
  }

  const items = await readLocalMemories();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const [removed] = items.splice(index, 1);
  await writeLocalMemories(items);
  return removed;
}

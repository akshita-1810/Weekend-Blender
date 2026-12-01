import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getConfiguredCloudinary,
  isCloudinaryConfigured,
} from '../config/cloudinary.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const LOCAL_UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

export function getImageStorageMode() {
  return isCloudinaryConfigured() ? 'cloudinary' : 'local_fallback';
}

function uploadBufferToCloudinary(cloudinaryClient, buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinaryClient.uploader.upload_stream(
      {
        folder: 'weekend-blender/memories',
        resource_type: 'image',
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        return resolve(result);
      }
    );

    stream.end(buffer);
  });
}

/**
 * Uploads an image buffer to Cloudinary when configured, or falls back to
 * local disk storage under backend/uploads/ for local development.
 */
export async function storeMemoryImage(file) {
  const cloudinaryClient = getConfiguredCloudinary();

  if (cloudinaryClient) {
    const uploaded = await uploadBufferToCloudinary(
      cloudinaryClient,
      file.buffer
    );
    return {
      imageUrl: uploaded.secure_url,
      imagePublicId: uploaded.public_id,
      storageProvider: 'cloudinary',
    };
  }

  // Clearly documented local development fallback when Cloudinary env vars are not set
  await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
  const ext =
    MIME_TO_EXT[file.mimetype?.toLowerCase()] ||
    path.extname(file.originalname || '') ||
    '.jpg';
  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
  const targetPath = path.join(LOCAL_UPLOADS_DIR, filename);

  await fs.writeFile(targetPath, file.buffer);

  return {
    imageUrl: `/uploads/${filename}`,
    imagePublicId: filename,
    storageProvider: 'local',
  };
}

/**
 * Deletes a stored memory image from Cloudinary or local disk.
 */
export async function deleteStoredMemoryImage(memory) {
  if (!memory?.imagePublicId) return;

  if (memory.storageProvider === 'cloudinary') {
    const cloudinaryClient = getConfiguredCloudinary();
    if (cloudinaryClient) {
      await cloudinaryClient.uploader.destroy(memory.imagePublicId, {
        resource_type: 'image',
      });
    }
    return;
  }

  if (memory.storageProvider === 'local') {
    const safeName = path.basename(memory.imagePublicId);
    const filePath = path.join(LOCAL_UPLOADS_DIR, safeName);
    await fs.unlink(filePath).catch((err) => {
      if (err.code !== 'ENOENT') throw err;
    });
  }
}

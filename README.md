# Weekend Blender

A full-stack hackathon web application built with React + Vite, Node.js + Express, MongoDB Atlas, Open-Meteo, and Cloudinary.

## Project Structure

- `frontend/` — React + Vite client application (`http://localhost:5173`)
- `backend/` — Node.js + Express API server (`http://localhost:5000`)

## Running Locally (Windows PowerShell)

> Note: If PowerShell blocks `npm` scripts due to execution policy, use `npm.cmd` instead of `npm`.

1. **Start the Backend**
   ```powershell
   cd backend
   npm.cmd run dev
   ```
   Health check endpoint: `http://localhost:5000/api/health`

2. **Start the Frontend** (in a second terminal)
   ```powershell
   cd frontend
   npm.cmd run dev
   ```
   Open `http://localhost:5173` in your browser.

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your credentials when ready:
- `MONGODB_URI`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `MAX_UPLOAD_MB` (optional, defaults to `5`)

### Local Development Fallback (Memory Wall)
If `MONGODB_URI` or Cloudinary credentials are left empty during local development, the Memory Wall API automatically uses a clearly labeled local fallback:
- Images are stored in `backend/uploads/` and served from `/uploads`.
- Memory metadata is stored in `backend/data/memories.local.json`.
- If `MONGODB_URI` **is** set but cannot connect, the API returns `503` instead of masking database errors.

#!/bin/bash
# Build script for deployment (Render, Railway, etc.)
# This installs Python deps, builds the React frontend, then starts the server.

set -e

echo "=== Installing Python dependencies ==="
pip install -r requirements.txt

echo "=== Building React frontend ==="
cd frontend
npm install
npm run build
cd ..

echo "=== Build complete. Starting server... ==="
uvicorn main:app --host 0.0.0.0 --port "${PORT:-8000}"

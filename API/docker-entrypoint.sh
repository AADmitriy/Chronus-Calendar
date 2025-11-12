#!/bin/sh
set -e

echo "🔍 Checking dependencies..."

if [ ! -d "./node_modules" ] || [ ! -d "./node_modules/mongodb" ]; then
  echo "📦 Dependencies not found. Installing..."
  npm ci || npm install
  echo "✅ Dependencies installed successfully!"
else
  echo "✅ Dependencies already installed. Skipping install."
fi

echo "🚀 Starting development server..."
exec npm run dev

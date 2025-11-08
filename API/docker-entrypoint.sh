#!/bin/sh
set -e

# Check if mongodb package exists (as a way to verify dependencies are installed)
if [ ! -d "node_modules/mongodb" ]; then
  echo "Dependencies not found. Installing dependencies..."
  npm install
  echo "Dependencies installed successfully!"
else
  echo "Dependencies already installed, skipping npm install"
fi

# Run the dev command
exec npm run dev


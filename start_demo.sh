#!/bin/bash

# SanitizeAI Demo Startup Script
echo "🛡️  Starting SanitizeAI Full Application Demo"
echo "=============================================="

# Check if Gemini API key is set
if [ -z "$GEMINI_API_KEY" ]; then
    echo "⚠️  GEMINI_API_KEY not found. Reading from .env file..."
    source .env
fi

# Start backend server
echo "🔧 Starting backend server on port 5001..."
export PORT=5001
python3 backend/app.py &
BACKEND_PID=$!

# Wait for backend to start
echo "⏳ Waiting for backend to initialize..."
sleep 3

# Check if backend is running
if curl -s http://localhost:5001/api/health > /dev/null; then
    echo "✅ Backend server is healthy!"
else
    echo "❌ Backend server failed to start"
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

# Start frontend server
echo "🎨 Starting frontend server..."
cd frontend && npm run dev &
FRONTEND_PID=$!

echo ""
echo "🚀 SanitizeAI is starting up!"
echo ""
echo "📱 Frontend: http://localhost:5173"
echo "🔧 Backend:  http://localhost:5001"
echo "📊 Health:   http://localhost:5001/api/health"
echo ""
echo "Press Ctrl+C to stop both servers"

# Function to cleanup processes
cleanup() {
    echo ""
    echo "🛑 Shutting down SanitizeAI..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Cleanup complete"
    exit 0
}

# Set trap for cleanup
trap cleanup INT TERM

# Wait for processes
wait
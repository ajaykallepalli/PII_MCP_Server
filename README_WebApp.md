# SanitizeAI - Full Web Application

A complete full-stack web application demonstrating **AI-powered text sanitization** with a modern React frontend and Flask backend API.

## 🎯 Live Demo Features

- **🔒 Real-time AI Sanitization**: Stream sanitization progress with Google Gemini AI
- **📊 Interactive Sample Datasets**: Pre-loaded examples for immediate testing  
- **🎨 Modern UI**: Beautiful React interface with Tailwind CSS and Framer Motion
- **⚡ Streaming Progress**: Watch AI processing in real-time
- **🔍 AI vs Pattern Comparison**: Side-by-side comparison of AI vs traditional methods
- **🛠️ Multiple Sanitization Tools**: PII, Financial, Health, and Workplace data
- **📱 Responsive Design**: Works perfectly on desktop and mobile

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- Google Gemini API key

### 1. Clone and Setup
```bash
git clone <repository>
cd sanitize-ai
```

### 2. Backend Setup
```bash
# Install Python dependencies
pip install flask flask-cors google-generativeai

# Set your API key in .env
echo "GEMINI_API_KEY=your_api_key_here" > .env
```

### 3. Frontend Setup
```bash
# Install frontend dependencies
cd frontend
npm install
```

### 4. Start the Application
```bash
# From the root directory
./start_demo.sh
```

This will automatically start:
- **Backend** on http://localhost:5001
- **Frontend** on http://localhost:5173

## 🏗️ Architecture

```
┌─────────────────────┐     ┌─────────────────────┐     ┌─────────────────────┐
│   React Frontend    │────▶│   Flask Backend     │────▶│  Google Gemini AI   │
│                     │     │                     │     │                     │
│ • Modern UI         │     │ • REST API          │     │ • Smart Tool        │
│ • Real-time updates │     │ • Streaming SSE     │     │   Selection         │
│ • Sample data       │     │ • CORS enabled      │     │ • Text Processing   │
│ • Comparison view   │     │ • Error handling    │     │ • Pattern Fallback  │
└─────────────────────┘     └─────────────────────┘     └─────────────────────┘
```

## 📱 User Interface

### Main Dashboard
- **Header**: Application title with backend connection status
- **Sample Datasets**: Click-to-load examples for quick testing
- **Input Form**: Text input with sanitization intent selection
- **Progress Bar**: Real-time streaming progress with step indicators
- **Results Display**: Tabbed view of sanitized text, original text, and metadata

### Comparison View
- **Side-by-Side Results**: AI-powered vs Pattern-based sanitization
- **Sample Selection**: Choose from pre-loaded datasets or custom input
- **Analysis Metrics**: Character count and processing method comparison

## 🛠️ API Endpoints

### Backend (Port 5001)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Backend health and AI provider status |
| `/api/samples` | GET | Get available sample datasets |
| `/api/sanitize/stream` | POST | Streaming sanitization with progress |
| `/api/sanitize` | POST | Simple sanitization (non-streaming) |
| `/api/compare` | POST | Compare AI vs pattern-based methods |

### Example API Usage

**Health Check:**
```bash
curl http://localhost:5001/api/health
```
```json
{
  "status": "healthy",
  "service": "SanitizeAI Backend", 
  "ai_provider": "gemini",
  "version": "1.0.0"
}
```

**Sanitize Text:**
```bash
curl -X POST http://localhost:5001/api/sanitize \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Call John Smith at john@email.com",
    "intent": "Anonymize personal information"
  }'
```

## 🎨 Frontend Components

### Core Components
- **App.tsx**: Main application container with routing and state management
- **SanitizationForm**: Input form with progress tracking  
- **ResultsDisplay**: Tabbed results view with copy functionality
- **SampleDatasets**: Interactive sample data selection
- **ComparisonView**: Side-by-side AI vs pattern comparison
- **StatusIndicator**: Backend connection status indicator
- **ProgressBar**: Animated progress tracking

### UI Features
- **Smooth Animations**: Framer Motion for fluid transitions
- **Responsive Design**: Tailwind CSS for mobile-friendly layouts
- **Interactive Elements**: Hover effects and click feedback
- **Real-time Updates**: Server-sent events for live progress
- **Copy to Clipboard**: Easy result sharing

## 🔧 Development

### Running in Development Mode

**Backend (with auto-reload):**
```bash
export GEMINI_API_KEY=your_key
export DEBUG=true
python3 backend/app.py
```

**Frontend (with hot reload):**
```bash
cd frontend
npm run dev
```

### Project Structure
```
sanitize-ai/
├── backend/
│   ├── app.py              # Flask application
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── App.tsx         # Main application
│   │   └── index.css       # Tailwind styles
│   ├── package.json        # Frontend dependencies
│   └── vite.config.ts      # Vite configuration
├── sanitize_ai.py          # Standalone Python script
├── start_demo.sh           # Demo startup script
└── README_WebApp.md        # This file
```

## 🔒 Security Features

- **CORS Configuration**: Properly configured for development
- **Input Validation**: Server-side validation of all inputs
- **Error Handling**: Graceful error handling and user feedback
- **API Key Security**: Environment variable protection
- **No Data Storage**: Text processed in memory only
- **Pattern Fallback**: Works offline without AI API

## 🎯 Sample Datasets

The application includes four pre-configured datasets:

1. **Personal Information**: Names, emails, phone numbers, addresses
2. **Financial Data**: Credit cards, bank accounts, cryptocurrency wallets  
3. **Health Information**: Medical records, prescriptions, insurance data
4. **Workplace Data**: Employee IDs, company information, salaries

Each dataset demonstrates different sanitization scenarios and AI tool selection.

## 🚀 Production Deployment

### Backend Deployment
```bash
# Install production server
pip install gunicorn

# Run with Gunicorn
gunicorn -w 4 -b 0.0.0.0:5001 backend.app:app
```

### Frontend Deployment
```bash
# Build for production
cd frontend
npm run build

# Serve static files
npm run preview
```

### Environment Variables
```bash
# Required
GEMINI_API_KEY=your_gemini_api_key

# Optional  
PORT=5001
DEBUG=false
```

## 🔧 Customization

### Adding New Sanitization Tools
1. Add tool definition in `sanitize_ai.py`
2. Update backend API to expose new tools
3. Add UI components for new tool types
4. Test with sample data

### Styling Customization
- Modify `tailwind.config.js` for theme changes
- Update `src/index.css` for custom animations
- Edit component styles in individual component files

### API Customization
- Add new endpoints in `backend/app.py`
- Update frontend API calls in components
- Add error handling and validation

## 📊 Performance

- **Backend Response**: Sub-second API responses
- **AI Processing**: 2-4 seconds for Gemini API calls
- **Streaming Updates**: Real-time progress feedback  
- **Frontend Rendering**: Optimized React components
- **Bundle Size**: Minimal production build

## 🧪 Testing

### Manual Testing
1. Start the application: `./start_demo.sh`
2. Test each sample dataset
3. Verify streaming progress works
4. Test AI vs pattern comparison
5. Check mobile responsiveness

### API Testing
```bash
# Test all endpoints
curl http://localhost:5001/api/health
curl http://localhost:5001/api/samples  
curl -X POST http://localhost:5001/api/sanitize -H "Content-Type: application/json" -d '{"text":"test","intent":"anonymize"}'
```

## 🐛 Troubleshooting

### Common Issues

**Backend won't start:**
- Check if port 5001 is available
- Verify Python dependencies are installed
- Ensure GEMINI_API_KEY is set

**Frontend can't connect:**
- Verify backend is running on port 5001
- Check CORS configuration
- Confirm API endpoints are accessible

**AI not working:**
- Verify GEMINI_API_KEY is valid
- Check internet connection
- Review backend logs for API errors

### Error Messages
- **"Backend Offline"**: Backend server not reachable
- **"No AI libraries found"**: Python dependencies missing
- **"API key not found"**: Environment variable not set

## 📈 Future Enhancements

- **User Authentication**: Login and session management
- **Batch Processing**: Upload and process multiple files
- **Export Options**: Download results in various formats
- **Custom Tools**: User-defined sanitization rules
- **Analytics Dashboard**: Usage statistics and metrics
- **API Rate Limiting**: Production-ready API limits

---

## 🏁 Getting Started

1. **Install dependencies** (Python + Node.js)
2. **Set your Gemini API key** in `.env`
3. **Run the demo**: `./start_demo.sh`
4. **Open your browser**: http://localhost:5173
5. **Try the samples** and see AI sanitization in action!

The application demonstrates the power of AI for text sanitization with a modern, responsive interface that makes complex AI interactions simple and intuitive.
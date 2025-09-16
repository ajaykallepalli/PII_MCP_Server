#!/usr/bin/env python3
"""
SanitizeAI Flask Backend
Web API for AI-powered text sanitization
"""

import os
import sys
import json
import time
from flask import Flask, request, jsonify, Response, stream_with_context
from flask_cors import CORS
from typing import Dict, Generator

# Add parent directory to path to import our sanitization logic
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sanitize_ai import SanitizeAI, SanitizationType

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend

# Initialize sanitizer
sanitizer = SanitizeAI()

# Sample datasets for the frontend
SAMPLE_DATASETS = [
    {
        "id": "pii",
        "name": "Personal Information",
        "description": "Names, emails, phone numbers, addresses",
        "text": "Hi, my name is John Smith. You can reach me at john.smith@email.com or call me at (555) 123-4567. I live at 123 Main Street, New York, NY 10001. My date of birth is January 15, 1985.",
        "intent": "Anonymize all personal information",
        "category": "pii"
    },
    {
        "id": "financial",
        "name": "Financial Data",
        "description": "Credit cards, bank accounts, crypto wallets",
        "text": "Please process payment using card number 4532-1234-5678-9012, expiration 12/25, CVV 123. Wire transfer to IBAN GB29NWBK60161331926819. Bitcoin wallet: 1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
        "intent": "Redact all financial information",
        "category": "financial"
    },
    {
        "id": "health",
        "name": "Health Information",
        "description": "Medical records, prescriptions, insurance",
        "text": "Patient ID: MR12345678. Diagnosed with hypertension by Dr. Sarah Johnson at Memorial Hospital. Prescription: Lisinopril 10mg daily. Insurance: Blue Cross Blue Shield, ID: BC123456789.",
        "intent": "Redact health information",
        "category": "health"
    },
    {
        "id": "workplace",
        "name": "Workplace Data",
        "description": "Employee IDs, company names, salaries",
        "text": "Employee ID: EMP001. Working on Project Phoenix at TechCorp Inc. Department: Engineering. Annual salary: $95,000. Reports to manager Alice Brown.",
        "intent": "Anonymize workplace information",
        "category": "workplace"
    }
]

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "service": "SanitizeAI Backend",
        "ai_provider": sanitizer.ai_provider,
        "version": "1.0.0"
    })

@app.route('/api/samples', methods=['GET'])
def get_samples():
    """Get sample datasets"""
    return jsonify({
        "samples": SAMPLE_DATASETS,
        "total": len(SAMPLE_DATASETS)
    })

@app.route('/api/tools', methods=['GET'])
def get_tools():
    """Get available sanitization tools"""
    tools = []
    for tool_type, tool in sanitizer.tools.items():
        tools.append({
            "id": tool.name,
            "name": tool.name.replace('_', ' ').title(),
            "description": tool.description,
            "keywords": tool.keywords,
            "type": tool_type.value
        })
    
    return jsonify({
        "tools": tools,
        "total": len(tools)
    })

def simulate_progress_steps() -> Generator[Dict, None, None]:
    """Simulate MCP-like progress steps for demo purposes"""
    steps = [
        {"step": "connecting", "message": "Connecting to AI service...", "progress": 10},
        {"step": "analyzing", "message": "Analyzing text content...", "progress": 25},
        {"step": "selecting_tool", "message": "Selecting appropriate sanitization tool...", "progress": 50},
        {"step": "processing", "message": "Processing with AI model...", "progress": 75},
        {"step": "finalizing", "message": "Finalizing sanitization...", "progress": 90},
    ]
    
    for step in steps:
        yield step
        time.sleep(0.3)  # Simulate processing time

@app.route('/api/sanitize/stream', methods=['POST'])
def sanitize_stream():
    """Streaming sanitization endpoint"""
    try:
        data = request.get_json()
        text = data.get('text', '')
        intent = data.get('intent', '')
        
        if not text or not intent:
            return jsonify({"error": "Text and intent are required"}), 400
        
        def generate():
            # Stream progress updates
            for progress_update in simulate_progress_steps():
                yield f"data: {json.dumps({'type': 'progress', **progress_update})}\n\n"
            
            # Perform actual sanitization
            result = sanitizer.sanitize_text(text, intent)
            
            # Stream final result
            final_result = {
                "type": "result",
                "data": {
                    "original_text": result["original_text"],
                    "sanitized_text": result["sanitized_text"],
                    "tool_used": result["tool_used"],
                    "tool_description": result["tool_description"],
                    "method": result.get("method", "unknown"),
                    "success": result["success"],
                    "progress": 100
                }
            }
            yield f"data: {json.dumps(final_result)}\n\n"
            yield f"data: [DONE]\n\n"
        
        return Response(
            stream_with_context(generate()),
            mimetype='text/plain',
            headers={
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
                'Access-Control-Allow-Origin': '*',
            }
        )
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/sanitize', methods=['POST'])
def sanitize():
    """Simple sanitization endpoint (non-streaming)"""
    try:
        data = request.get_json()
        text = data.get('text', '')
        intent = data.get('intent', '')
        
        if not text or not intent:
            return jsonify({"error": "Text and intent are required"}), 400
        
        result = sanitizer.sanitize_text(text, intent)
        
        return jsonify({
            "success": True,
            "data": {
                "original_text": result["original_text"],
                "sanitized_text": result["sanitized_text"],
                "tool_used": result["tool_used"],
                "tool_description": result["tool_description"],
                "method": result.get("method", "unknown"),
                "ai_provider": sanitizer.ai_provider
            }
        })
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/compare', methods=['POST'])
def compare_methods():
    """Compare AI vs pattern-based sanitization"""
    try:
        data = request.get_json()
        text = data.get('text', '')
        intent = data.get('intent', '')
        
        if not text or not intent:
            return jsonify({"error": "Text and intent are required"}), 400
        
        # Get AI result
        ai_result = sanitizer.sanitize_text(text, intent)
        
        # Force pattern-based result by temporarily disabling AI
        original_provider = sanitizer.ai_provider
        sanitizer.ai_provider = None
        pattern_result = sanitizer.sanitize_text(text, intent)
        sanitizer.ai_provider = original_provider
        
        return jsonify({
            "success": True,
            "data": {
                "original_text": text,
                "ai_result": {
                    "sanitized_text": ai_result["sanitized_text"],
                    "method": ai_result.get("method", "unknown"),
                    "tool_used": ai_result["tool_used"]
                },
                "pattern_result": {
                    "sanitized_text": pattern_result["sanitized_text"],
                    "method": pattern_result.get("method", "unknown"),
                    "tool_used": pattern_result["tool_used"]
                }
            }
        })
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Endpoint not found"}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({"error": "Internal server error"}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('DEBUG', 'false').lower() == 'true'
    
    print(f"🛡️  SanitizeAI Backend starting on port {port}")
    print(f"🤖 AI Provider: {sanitizer.ai_provider or 'pattern-based'}")
    print(f"🔧 Debug mode: {debug}")
    
    app.run(host='0.0.0.0', port=port, debug=debug)
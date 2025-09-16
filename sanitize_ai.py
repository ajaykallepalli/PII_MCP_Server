#!/usr/bin/env python3
"""
SanitizeAI - AI-powered text sanitization tool
Demonstrates how AI can protect sensitive information in text
"""

import os
import json
from typing import Dict, List, Optional
from dataclasses import dataclass
from enum import Enum

# For now, we'll use a simple OpenAI-compatible interface
# In production, you'd use the actual Google Gemini API
try:
    import openai
    HAS_OPENAI = True
except ImportError:
    HAS_OPENAI = False

try:
    import google.generativeai as genai
    HAS_GEMINI = True
except ImportError:
    HAS_GEMINI = False

if not HAS_OPENAI and not HAS_GEMINI:
    print("No AI libraries found. Install with:")
    print("  pip install openai  # for OpenAI GPT models")
    print("  pip install google-generativeai  # for Google Gemini models")
    print("Falling back to pattern-based sanitization...")

class SanitizationType(Enum):
    PII = "pii"
    FINANCIAL = "financial" 
    HEALTH = "health"
    WORKPLACE = "workplace"

@dataclass
class SanitizationTool:
    name: str
    description: str
    system_prompt: str
    keywords: List[str]

class SanitizeAI:
    def __init__(self, api_key: Optional[str] = None, model_provider: str = "auto"):
        self.model_provider = model_provider
        self.openai_key = api_key or os.getenv('OPENAI_API_KEY')
        self.gemini_key = os.getenv('GEMINI_API_KEY') or os.getenv('GOOGLE_API_KEY')
        
        # Initialize AI clients
        if HAS_OPENAI and self.openai_key:
            openai.api_key = self.openai_key
            
        if HAS_GEMINI and self.gemini_key:
            genai.configure(api_key=self.gemini_key)
            
        # Determine which AI provider to use
        if model_provider == "auto":
            if HAS_GEMINI and self.gemini_key:
                self.ai_provider = "gemini"
            elif HAS_OPENAI and self.openai_key:
                self.ai_provider = "openai"
            else:
                self.ai_provider = None
        else:
            self.ai_provider = model_provider
        
        # Define our sanitization tools (simulating MCP tools)
        self.tools = {
            SanitizationType.PII: SanitizationTool(
                name="anonymize_pii",
                description="Anonymizes personal identifiable information like names, emails, phone numbers, addresses, dates of birth, etc.",
                system_prompt="""You are a PII anonymizer. Replace any personally identifiable information (PII) with generic placeholders:
- Names → [NAME]
- Email addresses → [EMAIL] 
- Phone numbers → [PHONE]
- Addresses → [ADDRESS]
- Dates of birth → [DOB]
- Social security numbers → [SSN]
- Driver's license numbers → [LICENSE]

Return only the anonymized text, preserving the original structure and context.""",
                keywords=["name", "email", "phone", "address", "personal", "pii", "identity"]
            ),
            
            SanitizationType.FINANCIAL: SanitizationTool(
                name="redact_financial",
                description="Redacts financial information like credit cards, bank accounts, crypto wallets, etc.",
                system_prompt="""You are a financial data redactor. Replace any financial information with appropriate placeholders:
- Credit card numbers → [CREDIT_CARD]
- Bank account numbers → [BANK_ACCOUNT]
- IBAN numbers → [IBAN]
- Routing numbers → [ROUTING_NUMBER]
- Cryptocurrency wallet addresses → [CRYPTO_WALLET]
- Sort codes → [SORT_CODE]

Return only the redacted text, preserving the original structure and context.""",
                keywords=["credit", "card", "bank", "account", "financial", "money", "payment", "crypto", "wallet"]
            ),
            
            SanitizationType.HEALTH: SanitizationTool(
                name="redact_health_info", 
                description="Redacts protected health information like medical records, prescriptions, insurance info, etc.",
                system_prompt="""You are a health information redactor. Replace any protected health information (PHI) with appropriate placeholders:
- Medical record numbers → [MEDICAL_RECORD]
- Health insurance information → [INSURANCE_ID]
- Prescription details → [PRESCRIPTION]
- Medical conditions → [CONDITION]
- Doctor names → [DOCTOR]
- Hospital names → [HOSPITAL]
- Patient IDs → [PATIENT_ID]

Return only the redacted text, preserving the original structure and context.""",
                keywords=["medical", "health", "doctor", "hospital", "prescription", "insurance", "patient"]
            ),
            
            SanitizationType.WORKPLACE: SanitizationTool(
                name="anonymize_workplace",
                description="Anonymizes workplace information like company names, employee IDs, project names, etc.",
                system_prompt="""You are a workplace information anonymizer. Replace any work-related sensitive information with generic placeholders:
- Company names → [COMPANY]
- Employee IDs → [EMPLOYEE_ID]
- Project names → [PROJECT]
- Department names → [DEPARTMENT]
- Salary information → [SALARY]
- Internal systems → [SYSTEM]

Return only the anonymized text, preserving the original structure and context.""",
                keywords=["company", "employee", "project", "department", "salary", "work", "workplace"]
            )
        }

    def select_tool(self, text: str, intent: str) -> SanitizationTool:
        """Select the best sanitization tool based on user intent and text content"""
        intent_lower = intent.lower()
        text_lower = text.lower()
        
        # Score each tool based on keyword matches
        scores = {}
        for tool_type, tool in self.tools.items():
            score = 0
            
            # Check intent keywords
            for keyword in tool.keywords:
                if keyword in intent_lower:
                    score += 3
                if keyword in text_lower:
                    score += 1
            
            scores[tool_type] = score
        
        # Return the tool with highest score, default to PII if tie
        best_tool_type = max(scores, key=scores.get) if max(scores.values()) > 0 else SanitizationType.PII
        return self.tools[best_tool_type]

    def sanitize_text(self, text: str, intent: str) -> Dict:
        """Sanitize text using AI"""
        # Select appropriate tool
        tool = self.select_tool(text, intent)
        print(f"🔧 Selected tool: {tool.name}")
        
        # Use AI if available, otherwise fall back to pattern-based
        if self.ai_provider:
            return self._ai_sanitize(text, tool)
        else:
            return self._simulate_sanitization(text, tool)
    
    def _ai_sanitize(self, text: str, tool: SanitizationTool) -> Dict:
        """Sanitize using AI models"""
        try:
            if self.ai_provider == "openai":
                return self._openai_sanitize(text, tool)
            elif self.ai_provider == "gemini":
                return self._gemini_sanitize(text, tool)
            else:
                raise ValueError(f"Unknown AI provider: {self.ai_provider}")
        except Exception as e:
            print(f"❌ Error with {self.ai_provider} sanitization: {e}")
            return self._simulate_sanitization(text, tool)
    
    def _openai_sanitize(self, text: str, tool: SanitizationTool) -> Dict:
        """Sanitize using OpenAI GPT models"""
        response = openai.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": tool.system_prompt},
                {"role": "user", "content": f"Text to process: {text}"}
            ],
            max_tokens=1000,
            temperature=0.1
        )
        
        sanitized_text = response.choices[0].message.content.strip()
        
        return {
            "original_text": text,
            "sanitized_text": sanitized_text, 
            "tool_used": tool.name,
            "tool_description": tool.description,
            "success": True,
            "method": "openai-gpt"
        }
    
    def _gemini_sanitize(self, text: str, tool: SanitizationTool) -> Dict:
        """Sanitize using Google Gemini models"""
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        prompt = f"{tool.system_prompt}\n\nText to process: {text}"
        response = model.generate_content(prompt)
        
        sanitized_text = response.text.strip()
        
        return {
            "original_text": text,
            "sanitized_text": sanitized_text,
            "tool_used": tool.name, 
            "tool_description": tool.description,
            "success": True,
            "method": "google-gemini"
        }

    def _simulate_sanitization(self, text: str, tool: SanitizationTool) -> Dict:
        """Enhanced pattern-based sanitization when AI API is not available"""
        print("🤖 Using enhanced pattern-based sanitization (no AI API available)")
        
        import re
        sanitized = text
        
        # Enhanced pattern-based replacements based on tool type
        if tool.name == "anonymize_pii":
            # Email patterns (comprehensive)
            sanitized = re.sub(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', '[EMAIL]', sanitized)
            
            # Phone patterns (various formats)
            sanitized = re.sub(r'\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', '[PHONE]', sanitized)
            sanitized = re.sub(r'\+\d{1,3}[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}', '[PHONE]', sanitized)
            
            # Name patterns (capitalized words, common patterns)
            sanitized = re.sub(r'\b[A-Z][a-z]+ [A-Z][a-z]+\b', '[NAME]', sanitized)
            sanitized = re.sub(r'\bMr\.|Mrs\.|Ms\.|Dr\.\s+[A-Z][a-z]+', '[NAME]', sanitized)
            
            # Address patterns
            sanitized = re.sub(r'\b\d+\s+[A-Z][a-z]+\s+(Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd)', '[ADDRESS]', sanitized)
            
            # ZIP codes
            sanitized = re.sub(r'\b\d{5}(-\d{4})?\b', '[ZIP]', sanitized)
            
            # SSN patterns
            sanitized = re.sub(r'\b\d{3}-\d{2}-\d{4}\b', '[SSN]', sanitized)
            
        elif tool.name == "redact_financial":
            # Credit card patterns (various formats)
            sanitized = re.sub(r'\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b', '[CREDIT_CARD]', sanitized)
            sanitized = re.sub(r'\b\d{13,19}\b', '[CREDIT_CARD]', sanitized)
            
            # Bank account patterns
            sanitized = re.sub(r'\b\d{8,17}\b', '[BANK_ACCOUNT]', sanitized)
            
            # IBAN patterns
            sanitized = re.sub(r'\b[A-Z]{2}\d{2}[A-Z0-9]{4}\d{7}([A-Z0-9]?){0,16}\b', '[IBAN]', sanitized)
            
            # Bitcoin address patterns
            sanitized = re.sub(r'\b[13][a-km-zA-HJ-NP-Z1-9]{25,34}\b', '[CRYPTO_WALLET]', sanitized)
            sanitized = re.sub(r'\bbc1[a-z0-9]{39,59}\b', '[CRYPTO_WALLET]', sanitized)
            
            # Routing numbers
            sanitized = re.sub(r'\b\d{9}\b', '[ROUTING_NUMBER]', sanitized)
            
        elif tool.name == "redact_health_info":
            # Medical record patterns
            sanitized = re.sub(r'\b[A-Z]{2}\d{6,}\b', '[MEDICAL_RECORD]', sanitized)
            sanitized = re.sub(r'\bMR\d{6,}\b', '[MEDICAL_RECORD]', sanitized)
            
            # Doctor names
            sanitized = re.sub(r'\bDr\.\s+[A-Z][a-z]+\s+[A-Z][a-z]+\b', '[DOCTOR]', sanitized)
            
            # Insurance ID patterns
            sanitized = re.sub(r'\b[A-Z]{2,3}\d{6,}\b', '[INSURANCE_ID]', sanitized)
            
            # Hospital names (common patterns)
            sanitized = re.sub(r'\b[A-Z][a-z]+\s+(Hospital|Medical Center|Clinic|Health System)\b', '[HOSPITAL]', sanitized)
            
            # Patient ID patterns
            sanitized = re.sub(r'\bPatient ID:\s*[A-Z0-9]+\b', 'Patient ID: [PATIENT_ID]', sanitized)
            
        elif tool.name == "anonymize_workplace":
            # Employee ID patterns
            sanitized = re.sub(r'\bEMP\d+\b', '[EMPLOYEE_ID]', sanitized)
            sanitized = re.sub(r'\bEmployee ID:\s*[A-Z0-9]+\b', 'Employee ID: [EMPLOYEE_ID]', sanitized)
            
            # Salary patterns
            sanitized = re.sub(r'\$[\d,]+', '[SALARY]', sanitized)
            sanitized = re.sub(r'\b\d{2,3},\d{3}\s*(dollars?|USD)\b', '[SALARY]', sanitized)
            
            # Company names (Inc, Corp, LLC patterns)
            sanitized = re.sub(r'\b[A-Z][a-zA-Z]+\s+(Inc\.|Corp\.|LLC|Corporation)\b', '[COMPANY]', sanitized)
            
            # Project names (Project + Name pattern)
            sanitized = re.sub(r'\bProject\s+[A-Z][a-zA-Z]+\b', 'Project [PROJECT]', sanitized)
        
        return {
            "original_text": text,
            "sanitized_text": sanitized,
            "tool_used": tool.name,
            "tool_description": tool.description,
            "success": True,
            "method": "simulated"
        }

def run_demo():
    """Demo the sanitization functionality with sample data"""
    print("🛡️  SanitizeAI - Demo Mode")
    print("=" * 50)
    
    # Sample datasets
    samples = [
        {
            "name": "Personal Information",
            "text": "Hi, my name is John Smith. You can reach me at john.smith@email.com or call me at (555) 123-4567. I live at 123 Main Street, New York, NY 10001. My date of birth is January 15, 1985.",
            "intent": "Anonymize all personal information"
        },
        {
            "name": "Financial Data", 
            "text": "Please process payment using card number 4532-1234-5678-9012, expiration 12/25, CVV 123. Wire transfer to IBAN GB29NWBK60161331926819. Bitcoin wallet: 1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
            "intent": "Redact all financial information"
        },
        {
            "name": "Health Information",
            "text": "Patient ID: MR12345678. Diagnosed with hypertension by Dr. Sarah Johnson at Memorial Hospital. Prescription: Lisinopril 10mg daily. Insurance: Blue Cross Blue Shield, ID: BC123456789.",
            "intent": "Redact health information"
        },
        {
            "name": "Workplace Data",
            "text": "Employee ID: EMP001. Working on Project Phoenix at TechCorp Inc. Department: Engineering. Annual salary: $95,000. Reports to manager Alice Brown.",
            "intent": "Anonymize workplace information"
        }
    ]
    
    sanitizer = SanitizeAI()
    
    for i, sample in enumerate(samples, 1):
        print(f"\n📋 Sample {i}: {sample['name']}")
        print(f"📝 Intent: {sample['intent']}")
        print(f"📄 Original: {sample['text']}")
        
        result = sanitizer.sanitize_text(sample['text'], sample['intent'])
        
        if result['success']:
            print(f"✅ Sanitized: {result['sanitized_text']}")
            print(f"🔧 Tool used: {result['tool_used']}")
            if 'method' in result:
                print(f"⚙️  Method: {result['method']}")
        else:
            print(f"❌ Failed to sanitize")
        
        print("-" * 50)

def run_interactive():
    """Interactive CLI mode"""
    print("🛡️  SanitizeAI - Interactive Mode")
    print("=" * 50)
    print("Enter text to sanitize, or 'quit' to exit")
    print("Available intents: anonymize pii, redact financial, redact health, anonymize workplace")
    print()
    
    sanitizer = SanitizeAI()
    
    while True:
        try:
            text = input("📄 Enter text to sanitize: ").strip()
            if text.lower() in ['quit', 'exit', 'q']:
                print("👋 Goodbye!")
                break
            
            if not text:
                print("❌ Please enter some text")
                continue
            
            intent = input("📝 Enter sanitization intent: ").strip()
            if not intent:
                intent = "anonymize all sensitive information"
            
            print("\n🔄 Processing...")
            result = sanitizer.sanitize_text(text, intent)
            
            if result['success']:
                print(f"\n✅ Sanitized: {result['sanitized_text']}")
                print(f"🔧 Tool used: {result['tool_used']}")
                print(f"📋 Description: {result['tool_description']}")
                if 'method' in result:
                    print(f"⚙️  Method: {result['method']}")
            else:
                print(f"❌ Failed to sanitize")
            
            print("-" * 50)
            
        except KeyboardInterrupt:
            print("\n👋 Goodbye!")
            break
        except Exception as e:
            print(f"❌ Error: {e}")

def main():
    """Main CLI interface"""
    import sys
    
    print("🛡️  SanitizeAI - AI-powered text sanitization")
    print("Protects sensitive information in text using AI")
    print("=" * 60)
    
    if len(sys.argv) > 1:
        if sys.argv[1] == '--demo':
            run_demo()
        elif sys.argv[1] == '--interactive':
            run_interactive()
        elif sys.argv[1] == '--help':
            print_help()
        else:
            print(f"❌ Unknown option: {sys.argv[1]}")
            print_help()
    else:
        # Default: show menu
        show_menu()

def print_help():
    """Print help information"""
    print("""
Usage: python sanitize_ai.py [option]

Options:
  --demo         Run demo with sample datasets
  --interactive  Interactive CLI mode
  --help         Show this help message

Environment Variables:
  OPENAI_API_KEY  OpenAI API key for AI-powered sanitization
                  (falls back to pattern-based if not available)

Examples:
  python sanitize_ai.py --demo
  python sanitize_ai.py --interactive
  OPENAI_API_KEY=sk-... python sanitize_ai.py --demo
""")

def show_menu():
    """Show interactive menu"""
    while True:
        print("\nChoose an option:")
        print("1. 🚀 Run demo with sample data")
        print("2. 💬 Interactive mode") 
        print("3. ❓ Help")
        print("4. 🚪 Exit")
        
        choice = input("\nEnter choice (1-4): ").strip()
        
        if choice == '1':
            run_demo()
        elif choice == '2':
            run_interactive()
        elif choice == '3':
            print_help()
        elif choice == '4':
            print("👋 Goodbye!")
            break
        else:
            print("❌ Invalid choice. Please enter 1, 2, 3, or 4.")

if __name__ == "__main__":
    main()
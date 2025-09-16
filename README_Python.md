# SanitizeAI - Python Implementation

A Python implementation of SanitizeAI that demonstrates how **AI can protect sensitive information in text** using intelligent tool selection and multiple sanitization strategies.

## Features

- 🔒 **AI-Powered Text Sanitization**: Uses OpenAI GPT or Google Gemini to intelligently sanitize text
- 🛠️ **Multiple AI Providers**: Supports OpenAI GPT and Google Gemini models with automatic fallback
- 📊 **Smart Tool Selection**: Automatically selects the best sanitization tool based on content and intent
- 🎯 **Multiple Sanitization Types**: 
  - Personal Information (PII) anonymization
  - Financial data redaction
  - Health information redaction (HIPAA-compliant patterns)
  - Workplace data anonymization
- 🤖 **Fallback Pattern Matching**: Works without AI APIs using enhanced regex patterns
- 💬 **Interactive CLI**: Multiple usage modes including demo and interactive modes
- 🔧 **Extensible Architecture**: Easy to add new sanitization tools and AI providers

## Quick Start

1. **Download and test the script:**
   ```bash
   python3 sanitize_ai.py --demo
   ```

2. **Install AI libraries (optional):**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up API keys (optional):**
   ```bash
   export OPENAI_API_KEY="your-openai-key"
   # OR
   export GEMINI_API_KEY="your-gemini-key"
   ```

4. **Run with AI models:**
   ```bash
   python3 sanitize_ai.py --demo
   ```

## Usage Modes

### Demo Mode
Run with sample datasets to see sanitization in action:
```bash
python3 sanitize_ai.py --demo
```

### Interactive Mode
Enter your own text for sanitization:
```bash
python3 sanitize_ai.py --interactive
```

### Menu Mode (Default)
Run without arguments to see the interactive menu:
```bash
python3 sanitize_ai.py
```

### Help
```bash
python3 sanitize_ai.py --help
```

## Sanitization Tools

The system includes four specialized sanitization tools:

### 1. PII Anonymizer (`anonymize_pii`)
**Purpose**: Anonymizes personal identifiable information

**Patterns Detected**:
- Names (John Smith → [NAME])
- Email addresses (john@email.com → [EMAIL])
- Phone numbers ((555) 123-4567 → [PHONE])
- Addresses (123 Main Street → [ADDRESS])
- ZIP codes (10001 → [ZIP])
- Social Security Numbers (123-45-6789 → [SSN])

**Example**:
```
Input:  "Hi, my name is John Smith. Email: john@email.com, Phone: (555) 123-4567"
Output: "Hi, my name is [NAME]. Email: [EMAIL], Phone: [PHONE]"
```

### 2. Financial Data Redactor (`redact_financial`)
**Purpose**: Redacts financial information

**Patterns Detected**:
- Credit card numbers (4532-1234-5678-9012 → [CREDIT_CARD])
- Bank account numbers → [BANK_ACCOUNT]
- IBAN numbers (GB29NWBK60161331926819 → [IBAN])
- Cryptocurrency wallets (1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa → [CRYPTO_WALLET])
- Routing numbers → [ROUTING_NUMBER]

**Example**:
```
Input:  "Card: 4532-1234-5678-9012, Bitcoin: 1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa"
Output: "Card: [CREDIT_CARD], Bitcoin: [CRYPTO_WALLET]"
```

### 3. Health Info Redactor (`redact_health_info`)
**Purpose**: Redacts protected health information (PHI)

**Patterns Detected**:
- Medical record numbers (MR12345678 → [MEDICAL_RECORD])
- Doctor names (Dr. Sarah Johnson → [DOCTOR])
- Hospital names (Memorial Hospital → [HOSPITAL])
- Insurance IDs → [INSURANCE_ID]
- Patient IDs → [PATIENT_ID]

**Example**:
```
Input:  "Patient MR12345678 seen by Dr. Sarah Johnson at Memorial Hospital"
Output: "Patient [MEDICAL_RECORD] seen by [DOCTOR] at [HOSPITAL]"
```

### 4. Workplace Anonymizer (`anonymize_workplace`)
**Purpose**: Anonymizes workplace-related information

**Patterns Detected**:
- Employee IDs (EMP001 → [EMPLOYEE_ID])
- Company names (TechCorp Inc. → [COMPANY])
- Project names (Project Phoenix → Project [PROJECT])
- Salary information ($95,000 → [SALARY])

**Example**:
```
Input:  "Employee EMP001 at TechCorp Inc. earns $95,000 on Project Phoenix"
Output: "Employee [EMPLOYEE_ID] at [COMPANY] earns [SALARY] on Project [PROJECT]"
```

## AI Models Supported

### OpenAI GPT
- **Model**: `gpt-3.5-turbo`
- **Setup**: Set `OPENAI_API_KEY` environment variable
- **Pros**: Fast, reliable, good at following instructions
- **Usage**: Automatic if OpenAI key is available

### Google Gemini
- **Model**: `gemini-pro`
- **Setup**: Set `GEMINI_API_KEY` or `GOOGLE_API_KEY` environment variable
- **Pros**: Free tier available, good reasoning capabilities
- **Usage**: Preferred over OpenAI if both are available

### Pattern-Based Fallback
- **No API Key Required**: Works offline with regex patterns
- **Fast**: Instant processing
- **Reliable**: Consistent results for known patterns
- **Limitations**: May miss complex or unusual formatting

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   User Input    │───▶│   Tool Selector   │───▶│ Sanitization    │
│ Text + Intent   │    │ (AI or Keywords)  │    │     Tool        │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                │                        │
                                ▼                        ▼
                       ┌──────────────────┐    ┌─────────────────┐
                       │  Available Tools │    │   AI Provider   │
                       │ • PII Anonymizer │    │ • OpenAI GPT    │
                       │ • Financial      │    │ • Google Gemini │
                       │ • Health Info    │    │ • Pattern-Based │
                       │ • Workplace      │    │   (Fallback)    │
                       └──────────────────┘    └─────────────────┘
```

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI API key for GPT models | `sk-...` |
| `GEMINI_API_KEY` | Google Gemini API key | `AI...` |
| `GOOGLE_API_KEY` | Alternative for Gemini API key | `AI...` |

## Installation

### Basic (Pattern-based only)
No installation required! The script works with just Python 3.6+

### With AI Support
```bash
# Install requirements
pip install -r requirements.txt

# Set up API keys
export OPENAI_API_KEY="your-openai-key"
# OR
export GEMINI_API_KEY="your-gemini-key"
```

### Individual AI Libraries
```bash
# For OpenAI GPT support
pip install openai>=1.0.0

# For Google Gemini support  
pip install google-generativeai>=0.5.0
```

## Example Outputs

### Personal Information Sanitization
```bash
$ python3 sanitize_ai.py --demo

📋 Sample 1: Personal Information
📝 Intent: Anonymize all personal information
📄 Original: Hi, my name is John Smith. You can reach me at john.smith@email.com or call me at (555) 123-4567. I live at 123 Main Street, New York, NY 10001.

🔧 Selected tool: anonymize_pii
✅ Sanitized: Hi, my name is [NAME]. You can reach me at [EMAIL] or call me at [PHONE]. I live at 123 [NAME], [NAME], NY [ZIP].
🔧 Tool used: anonymize_pii
⚙️  Method: google-gemini
```

### Financial Data Redaction
```bash
📋 Sample 2: Financial Data  
📝 Intent: Redact all financial information
📄 Original: Please process payment using card number 4532-1234-5678-9012, expiration 12/25, CVV 123. Bitcoin wallet: 1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa

🔧 Selected tool: redact_financial
✅ Sanitized: Please process payment using card number [CREDIT_CARD], expiration 12/25, CVV 123. Bitcoin wallet: [CRYPTO_WALLET]
🔧 Tool used: redact_financial
⚙️  Method: google-gemini
```

## Security & Privacy

- **Defensive Security Focus**: Only creates tools for protecting sensitive data
- **No Data Storage**: Text is processed in memory and not stored
- **API Security**: API keys are read from environment variables only
- **Local Fallback**: Works completely offline with pattern-based sanitization
- **Transparent Processing**: Shows which tool and method was used

## Extending the System

### Adding New Sanitization Tools

1. **Define the tool** in the `SanitizeAI.__init__` method:
```python
SanitizationType.CUSTOM: SanitizationTool(
    name="custom_sanitizer",
    description="Sanitizes custom sensitive data",
    system_prompt="Your custom sanitization prompt...",
    keywords=["custom", "special", "proprietary"]
)
```

2. **Add pattern rules** in `_simulate_sanitization`:
```python
elif tool.name == "custom_sanitizer":
    # Add your regex patterns here
    sanitized = re.sub(r'custom_pattern', '[CUSTOM]', sanitized)
```

### Adding New AI Providers

1. **Add provider detection** in `__init__`:
```python
try:
    import your_ai_library
    HAS_YOUR_AI = True
except ImportError:
    HAS_YOUR_AI = False
```

2. **Add provider method** in `_ai_sanitize`:
```python
elif self.ai_provider == "your_ai":
    return self._your_ai_sanitize(text, tool)
```

3. **Implement the method**:
```python
def _your_ai_sanitize(self, text: str, tool: SanitizationTool) -> Dict:
    # Your AI implementation here
    pass
```

## Testing

Run the demo to test all sanitization types:
```bash
python3 sanitize_ai.py --demo
```

Test interactive mode:
```bash
python3 sanitize_ai.py --interactive
```

Test specific scenarios:
```bash
# Test with your own data
python3 -c "
from sanitize_ai import SanitizeAI
sanitizer = SanitizeAI()
result = sanitizer.sanitize_text('John Smith email john@test.com', 'anonymize pii')
print(result['sanitized_text'])
"
```

## Use Cases

- **Data Privacy Compliance**: GDPR, CCPA, HIPAA compliance
- **Development & Testing**: Sanitize production data for dev/test environments  
- **Document Processing**: Clean sensitive info from documents before sharing
- **Log Sanitization**: Remove PII from application logs
- **Data Sharing**: Sanitize datasets before external sharing
- **Customer Support**: Protect customer data in support tickets

## License

MIT License - Use this code for educational and commercial purposes.

## Contributing

This is a demonstration project. Feel free to:
- Add new sanitization patterns
- Support additional AI providers
- Improve the CLI interface
- Add new sanitization tools

## Support

For questions or issues:
1. Check the `--help` output
2. Review the sample outputs in demo mode
3. Test with pattern-based mode first (no API keys needed)
4. Verify your API keys are set correctly

---

**⚠️ Important**: This tool is designed for defensive security purposes only. It protects sensitive information rather than extracting it. Always verify sanitization results before sharing data.
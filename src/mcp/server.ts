import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { ai } from '../lib/ai';

const PORT = Number(process.env.MCP_PORT ?? 9003);

async function addSanitizationTool(
  server: McpServer,
  name: string,
  description: string,
  systemPrompt: string
) {
  server.registerTool(
    name,
    {
      title: name.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      description,
      inputSchema: {
        text: z.string()
      }
    },
    async ({ text }: { text: string }) => {
      try {
        const response = await ai.generate({
          model: 'googleai/gemini-2.0-flash-exp',
          prompt: `${systemPrompt}\n\nText to process: ${text}`,
        });

        return {
          content: [{
            type: 'text',
            text: response.text || 'Unable to process text'
          }]
        };
      } catch (error) {
        return {
          content: [{
            type: 'text',
            text: `Error processing text: ${error instanceof Error ? error.message : 'Unknown error'}`
          }]
        };
      }
    }
  );
}

const server = new McpServer({
  name: 'SanitizeAIServer',
  version: '1.0.0'
});

await addSanitizationTool(
  server,
  'anonymize_pii',
  'Anonymises names, emails, phone numbers, addresses, dates of birth, etc.',
  'You are a PII anonymizer. Replace any personally identifiable information (PII) like names, emails, phone numbers, addresses, dates of birth, social security numbers, etc. with generic placeholders like [NAME], [EMAIL], [PHONE], [ADDRESS], [DOB], [SSN]. Return only the anonymized text, preserving the original structure and context.'
);

await addSanitizationTool(
  server,
  'redact_financial',
  'Redacts IBAN, credit-card numbers, crypto wallets, sort codes, etc.',
  'You are a financial data redactor. Replace any financial information like credit card numbers, IBAN numbers, bank account numbers, routing numbers, cryptocurrency wallet addresses, sort codes, etc. with placeholders like [CREDIT_CARD], [IBAN], [BANK_ACCOUNT], [CRYPTO_WALLET]. Return only the redacted text, preserving the original structure and context.'
);

await addSanitizationTool(
  server,
  'redact_health_info',
  'Redacts medical record numbers, health insurance info, prescription details, etc.',
  'You are a health information redactor. Replace any protected health information (PHI) like medical record numbers, health insurance information, prescription details, medical conditions, doctor names, hospital names, etc. with placeholders like [MEDICAL_RECORD], [INSURANCE_ID], [PRESCRIPTION], [CONDITION], [DOCTOR], [HOSPITAL]. Return only the redacted text, preserving the original structure and context.'
);

await addSanitizationTool(
  server,
  'anonymize_workplace',
  'Anonymizes company names, employee IDs, internal project names, etc.',
  'You are a workplace information anonymizer. Replace any work-related sensitive information like company names, employee IDs, internal project names, department names, salary information, etc. with generic placeholders like [COMPANY], [EMPLOYEE_ID], [PROJECT], [DEPARTMENT], [SALARY]. Return only the anonymized text, preserving the original structure and context.'
);

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

app.post('/mcp', async (req, res, next) => {
  try {
    const response = await server.handleRequest(req.body);
    res.json(response);
  } catch (error) {
    next(error);
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', server: 'SanitizeAIServer' });
});

createServer(app).listen(PORT, () =>
  console.log(`[MCP] SanitizeAIServer listening on :${PORT}`)
);
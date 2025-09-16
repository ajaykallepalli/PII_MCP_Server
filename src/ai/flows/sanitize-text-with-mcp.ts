import { z } from 'zod';
import { ai } from '../../lib/ai';

const inputSchema = z.object({
  text: z.string(),
  sanitizationRequest: z.string(),
});
type Input = z.infer<typeof inputSchema>;

const outputSchema = z.object({
  sanitizedText: z.string(),
  toolUsed: z.string(),
});
type Output = z.infer<typeof outputSchema>;

// Simulated MCP tools - in a real implementation, these would be on the MCP server
const mcpTools = [
  {
    name: 'anonymize_pii',
    description: 'Anonymizes personal identifiable information like names, emails, phone numbers, addresses, dates of birth, etc.',
    systemPrompt: 'You are a PII anonymizer. Replace any personally identifiable information (PII) like names, emails, phone numbers, addresses, dates of birth, social security numbers, etc. with generic placeholders like [NAME], [EMAIL], [PHONE], [ADDRESS], [DOB], [SSN]. Return only the anonymized text, preserving the original structure and context.'
  },
  {
    name: 'redact_financial',
    description: 'Redacts IBAN, credit-card numbers, crypto wallets, sort codes, etc.',
    systemPrompt: 'You are a financial data redactor. Replace any financial information like credit card numbers, IBAN numbers, bank account numbers, routing numbers, cryptocurrency wallet addresses, sort codes, etc. with placeholders like [CREDIT_CARD], [IBAN], [BANK_ACCOUNT], [CRYPTO_WALLET]. Return only the redacted text, preserving the original structure and context.'
  },
  {
    name: 'redact_health_info',
    description: 'Redacts medical record numbers, health insurance info, prescription details, etc.',
    systemPrompt: 'You are a health information redactor. Replace any protected health information (PHI) like medical record numbers, health insurance information, prescription details, medical conditions, doctor names, hospital names, etc. with placeholders like [MEDICAL_RECORD], [INSURANCE_ID], [PRESCRIPTION], [CONDITION], [DOCTOR], [HOSPITAL]. Return only the redacted text, preserving the original structure and context.'
  },
  {
    name: 'anonymize_workplace',
    description: 'Anonymizes company names, employee IDs, internal project names, etc.',
    systemPrompt: 'You are a workplace information anonymizer. Replace any work-related sensitive information like company names, employee IDs, internal project names, department names, salary information, etc. with generic placeholders like [COMPANY], [EMPLOYEE_ID], [PROJECT], [DEPARTMENT], [SALARY]. Return only the anonymized text, preserving the original structure and context.'
  }
];

export async function sanitizeTextWithMCP(
  raw: Input,
  onProgress?: (step: string) => void
): Promise<Output> {
  onProgress?.('mcp_connect_start');
  
  // Simulate MCP connection delay
  await new Promise(resolve => setTimeout(resolve, 500));
  onProgress?.('mcp_connect_finish');

  onProgress?.('list_tools');
  // Simulate listing tools from MCP server
  await new Promise(resolve => setTimeout(resolve, 300));

  onProgress?.('select_tool');
  const { text: userText, sanitizationRequest } = inputSchema.parse(raw);

  // Use AI to select the appropriate tool
  const toolSelectionPrompt = `You are an assistant that picks exactly ONE tool from the list below to satisfy the user's request.

User request: "${sanitizationRequest}"
User text (first 200 chars): "${userText.slice(0, 200)}"

Available tools:
${mcpTools.map((t) => ` - ${t.name}: ${t.description}`).join('\n')}

Respond with just the tool name that best matches the user's request.`;

  const llmResp = await ai.generate({
    model: 'googleai/gemini-2.0-flash-exp',
    prompt: toolSelectionPrompt,
  });

  const selectedToolName = llmResp.text?.trim() || '';
  const tool = mcpTools.find(t => 
    selectedToolName.includes(t.name) || 
    t.name.includes(selectedToolName.toLowerCase().replace(/\s+/g, '_'))
  ) || mcpTools[0]; // fallback to first tool

  onProgress?.('tool_exec_start');
  
  // Execute the selected tool (simulate MCP tool execution)
  const sanitizationResponse = await ai.generate({
    model: 'googleai/gemini-2.0-flash-exp',
    prompt: `${tool.systemPrompt}\n\nText to process: ${userText}`,
  });

  onProgress?.('tool_exec_finish');

  return {
    sanitizedText: sanitizationResponse.text || userText,
    toolUsed: tool.name,
  };
}
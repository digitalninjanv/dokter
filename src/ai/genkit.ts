
import { genkit, z } from 'genkit';
import { googleAI, gemini15Flash } from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [googleAI()],
  model: gemini15Flash, // Use a fast, efficient model
});

// Define a flow to analyze leave requests
export const analyzeLeaveRequest = ai.defineFlow({
  name: 'analyzeLeaveRequest',
  inputSchema: z.string(),
  outputSchema: z.string(),
}, async (reason) => {
  const { text } = await ai.generate({
    prompt: `Analyze the following leave request reason and provide a very brief, professional summary (max 10 words) and a category (e.g., Medical, Family, Personal). Format: "Category: Summary".

    Reason: "${reason}"`,
  });
  return text;
});

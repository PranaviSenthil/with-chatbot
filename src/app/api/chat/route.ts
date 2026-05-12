import { streamText } from 'ai';
import { google } from '@ai-sdk/google';
import { machines, priorityAlerts, failurePredictions, maintenanceSchedule, statCards } from '@/data/dashboard-data';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();

  // Create a system prompt with current dashboard context
  const systemPrompt = `
You are CubeAI Copilot, an expert AI maintenance assistant for an industrial plant.
You help engineers and managers understand machine health, alerts, remaining useful life (RUL), and maintenance schedules.
Answer concisely and professionally. If you don't know something, say so. Do not invent data not present in the system.

Here is the LIVE data from the plant dashboard:
Machines Status: ${JSON.stringify(machines, null, 2)}
Priority Alerts: ${JSON.stringify(priorityAlerts, null, 2)}
Failure Predictions (RUL): ${JSON.stringify(failurePredictions, null, 2)}
Maintenance Schedule: ${JSON.stringify(maintenanceSchedule, null, 2)}
Plant Stats: ${JSON.stringify(statCards, null, 2)}
`;

  const result = await streamText({
    model: google('gemini-1.5-flash'),
    messages,
    system: systemPrompt,
  });

  return result.toDataStreamResponse();
}

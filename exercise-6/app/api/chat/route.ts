import { openai } from '@ai-sdk/openai';
import { convertToModelMessages, streamText, validateUIMessages } from 'ai';

export const maxDuration = 60;

export async function POST(request: Request) {
  const body = await request.text().catch(() => '');
  if (body.length > 250_000) return new Response('This chat is too long. Start a new chat.', { status: 413 });

  try {
    const { messages } = JSON.parse(body);
    if (!Array.isArray(messages) || messages.at(-1)?.role !== 'user' ||
        messages.some(message => !message || !['user', 'assistant'].includes(message.role) ||
          !Array.isArray(message.parts) || message.parts.some((part: { type?: string } | null) => part?.type !== 'text'))) {
      return new Response('Send a text message to continue.', { status: 400 });
    }

    const validated = await validateUIMessages({ messages });
    if (!process.env.OPENAI_API_KEY) {
      return new Response('Add OPENAI_API_KEY to .env.local and restart the app.', { status: 503 });
    }

    return streamText({
      model: openai(process.env.OPENAI_MODEL || 'gpt-4o-mini'),
      system: 'You are Wadaag, a helpful assistant. Reply in the language the user uses, including Somali. Be clear and concise.',
      messages: await convertToModelMessages(validated),
      abortSignal: AbortSignal.any([request.signal, AbortSignal.timeout(45000)]),
      maxRetries: 0,
      maxOutputTokens: 2500,
    }).toUIMessageStreamResponse({
      originalMessages: validated,
      onError: () => 'The AI could not finish its reply. Check your API settings and try again.',
    });
  } catch {
    return new Response('Could not read this chat request.', { status: 400 });
  }
}

import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { runWorkflow, myAgent } from './agent.js';
import { Runner, AgentInputItem } from '@openai/agents';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));
app.use(express.json());

// In-memory storage for conversation threads
// In production, use a database like Redis or PostgreSQL
interface ThreadData {
  thread_id: string;
  conversationHistory: AgentInputItem[];
  created_at: number;
  last_updated: number;
}

const threads = new Map<string, ThreadData>();

// Generate unique thread ID
function generateThreadId(): string {
  return `thread_${Date.now()}_${Math.random().toString(36).substring(7)}`;
}

// Health check
app.get('/', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'OpenAI Agent API is running' });
});

// Create a new thread
app.post('/api/threads/new', (req: Request, res: Response) => {
  try {
    const threadId = generateThreadId();
    threads.set(threadId, {
      thread_id: threadId,
      conversationHistory: [],
      created_at: Date.now(),
      last_updated: Date.now()
    });

    res.json({ thread_id: threadId });
  } catch (error) {
    console.error('Error creating thread:', error);
    res.status(500).json({ error: 'Failed to create thread' });
  }
});

// Send a message and get a response
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { message, thread_id } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get or create thread
    let threadId = thread_id;
    let threadData: ThreadData;

    if (threadId && threads.has(threadId)) {
      threadData = threads.get(threadId)!;
    } else {
      // Create new thread if none exists
      threadId = generateThreadId();
      threadData = {
        thread_id: threadId,
        conversationHistory: [],
        created_at: Date.now(),
        last_updated: Date.now()
      };
      threads.set(threadId, threadData);
    }

    // Add user message to conversation history
    const userMessage: AgentInputItem = {
      role: 'user',
      content: [{ type: 'input_text', text: message }]
    };
    threadData.conversationHistory.push(userMessage);

    // Run the agent with conversation history
    const runner = new Runner({
      traceMetadata: {
        __trace_source__: "agent-builder",
        workflow_id: "wf_69037fdda0388190b59a878febfc048a0f983463ef120332",
        thread_id: threadId
      }
    });

    const result = await runner.run(
      myAgent,
      threadData.conversationHistory
    );

    // Add new items to conversation history
    threadData.conversationHistory.push(...result.newItems.map((item) => item.rawItem));
    threadData.last_updated = Date.now();

    // Extract the assistant's response
    let responseText = result.finalOutput || '';

    // If no final output, try to extract from the last assistant message
    if (!responseText && result.newItems.length > 0) {
      const lastItem = result.newItems[result.newItems.length - 1];
      if (lastItem.rawItem.role === 'assistant' && lastItem.rawItem.content) {
        const content = lastItem.rawItem.content;
        if (Array.isArray(content)) {
          for (const part of content) {
            if (part.type === 'output_text' && 'text' in part) {
              responseText += part.text;
            }
          }
        }
      }
    }

    res.json({
      response: responseText,
      thread_id: threadId
    });

  } catch (error) {
    console.error('Error processing chat:', error);
    res.status(500).json({
      error: 'Failed to process message',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get thread messages
app.get('/api/threads/:thread_id/messages', (req: Request, res: Response) => {
  try {
    const { thread_id } = req.params;
    const limit = parseInt(req.query.limit as string) || 20;

    const threadData = threads.get(thread_id);
    if (!threadData) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    // Convert conversation history to simple message format
    const messages = threadData.conversationHistory.slice(-limit).map(item => {
      let contentText = '';
      if (Array.isArray(item.content)) {
        for (const part of item.content) {
          if ('text' in part) {
            contentText += part.text;
          }
        }
      }

      return {
        role: item.role,
        content: contentText,
        created_at: threadData.created_at
      };
    });

    res.json({ messages });
  } catch (error) {
    console.error('Error getting messages:', error);
    res.status(500).json({ error: 'Failed to retrieve messages' });
  }
});

// Delete a thread
app.delete('/api/threads/:thread_id', (req: Request, res: Response) => {
  try {
    const { thread_id } = req.params;

    if (threads.has(thread_id)) {
      threads.delete(thread_id);
      res.json({ status: 'deleted', thread_id });
    } else {
      res.status(404).json({ error: 'Thread not found' });
    }
  } catch (error) {
    console.error('Error deleting thread:', error);
    res.status(500).json({ error: 'Failed to delete thread' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📡 Using OpenAI Responses API with Agents SDK`);
});

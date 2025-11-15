# OpenAI Agent Chat Application

A full-stack application featuring a React frontend and Node.js/TypeScript backend for interacting with your OpenAI Agent using the **Responses API** (not the deprecated Assistants API). This application manages conversation threads and provides a clean chat interface without spawning new agents.

## Features

- Clean, modern chat interface built with React and TypeScript
- Session management using thread-based conversation history
- Persistent conversation via thread IDs stored in localStorage
- Node.js/TypeScript backend with Express
- Uses OpenAI **Responses API** with the `@openai/agents` SDK
- Thread-based conversation continuity
- Uses your existing agent configuration (doesn't create new agents)

## Architecture

```
.
├── backend/          # Node.js/TypeScript server
│   ├── src/
│   │   ├── server.ts    # Express API server
│   │   └── agent.ts     # Your OpenAI agent configuration
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
└── frontend/         # React TypeScript application
    ├── src/
    │   ├── App.tsx      # Main application component
    │   ├── Chat.tsx     # Chat interface component
    │   └── api.ts       # API service layer
    ├── package.json
    └── vite.config.ts
```

## Key Differences from Assistants API

This application uses the **Responses API** via the `@openai/agents` SDK, which is the modern approach:

- ✅ Uses Responses API (future-proof)
- ✅ Thread management handled in-memory (easily extensible to database)
- ✅ Full conversation context maintained
- ✅ No assistant spawning - uses your configured agent
- ❌ Does NOT use deprecated Assistants API

## Prerequisites

- Node.js 18 or higher
- npm or yarn
- OpenAI API key

## Setup Instructions

### 1. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:

```env
OPENAI_API_KEY=sk-your-api-key-here
PORT=8000
```

**Important:** The agent configuration in `src/agent.ts` already includes:
- Your agent instructions
- Tool configurations (file search, web search, code interpreter)
- Model settings
- All your custom tools and parameters

Start the backend server:

```bash
npm run dev
```

The API will be available at `http://localhost:8000`

### 2. Frontend Setup

In a new terminal, navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage

1. Open your browser and navigate to `http://localhost:3000`
2. Start typing your message in the input box
3. Press "Send" or hit Enter to send your message
4. The agent will respond using the Responses API with your configured instructions
5. Your conversation thread is automatically saved
6. Click "New Thread" to start a fresh conversation
7. Click "Clear" to reset the current conversation

## API Endpoints

### POST `/api/chat`
Send a message to the agent

**Request:**
```json
{
  "message": "Your message here",
  "thread_id": "thread_1234567890_abc123" // optional
}
```

**Response:**
```json
{
  "response": "Agent's response",
  "thread_id": "thread_1234567890_abc123"
}
```

### POST `/api/threads/new`
Create a new conversation thread

**Response:**
```json
{
  "thread_id": "thread_1234567890_abc123"
}
```

### GET `/api/threads/{thread_id}/messages`
Retrieve message history for a thread

**Query Parameters:**
- `limit`: Number of messages to retrieve (default: 20)

**Response:**
```json
{
  "messages": [
    {
      "role": "user",
      "content": "Hello",
      "created_at": 1234567890
    },
    {
      "role": "assistant",
      "content": "Hi there!",
      "created_at": 1234567891
    }
  ]
}
```

### DELETE `/api/threads/{thread_id}`
Delete a conversation thread

**Response:**
```json
{
  "status": "deleted",
  "thread_id": "thread_1234567890_abc123"
}
```

## How It Works

### Responses API with Agents SDK

The backend uses the `@openai/agents` SDK which leverages the Responses API:

1. **Agent Configuration** (`agent.ts`):
   - Defines your agent with instructions, tools, and model settings
   - Includes file search, web search, and code interpreter tools
   - Your custom stakeholder taxonomy tool

2. **Conversation Management** (`server.ts`):
   - Threads stored in-memory (easily extendable to Redis/PostgreSQL)
   - Each thread maintains full conversation history
   - Agent runs with complete context for coherent responses

3. **Runner Execution**:
   - Each message creates a new Runner instance
   - Runner executes the agent with full conversation history
   - Responses are extracted and sent back to frontend

### Session Management

- **Thread Creation**: Automatic on first message or manual via "New Thread"
- **Thread Storage**: In-memory Map (backend) + localStorage (frontend)
- **Conversation History**: Full message array maintained per thread
- **Context Preservation**: All previous messages sent to agent for context

## Customizing Your Agent

Edit `backend/src/agent.ts` to modify:

- **Instructions**: Update the `instructions` field in `myAgent`
- **Tools**: Add/remove tools from the `tools` array
- **Model Settings**: Modify `modelSettings` for reasoning effort, etc.
- **File IDs**: Update vector store and file IDs for your data

Example:

```typescript
export const myAgent = new Agent({
  name: "My Custom Agent",
  instructions: "Your custom instructions here...",
  model: "gpt-5",
  tools: [
    // Your tools
  ],
  modelSettings: {
    parallelToolCalls: true,
    reasoning: {
      effort: "high", // low, medium, high
      summary: "auto"
    },
    store: true
  }
});
```

## Production Deployment

### Backend

For production, consider:

1. **Database for Threads**: Replace in-memory storage with Redis or PostgreSQL
2. **Environment Variables**: Use proper secret management
3. **Build the TypeScript**: `npm run build` then `npm start`
4. **Process Manager**: Use PM2 or similar
5. **Monitoring**: Add logging and error tracking

```bash
cd backend
npm run build
node dist/server.js
```

### Frontend

```bash
cd frontend
npm run build
# Serve the dist/ folder with nginx, Vercel, etc.
```

## Troubleshooting

### Backend Issues

**Error: "Failed to process message"**
- Check your OpenAI API key in `.env`
- Verify you have sufficient API credits
- Check the console logs for detailed error messages

**Error: Module not found**
- Run `npm install` in the backend directory
- Ensure you're using Node.js 18+

### Frontend Issues

**Can't connect to backend**
- Ensure backend server is running on port 8000
- Check CORS configuration in `backend/src/server.ts`

**Messages not loading**
- Check browser console for errors
- Verify thread ID is valid
- Clear localStorage and start a new thread

## Technology Stack

**Backend:**
- Node.js - JavaScript runtime
- Express - Web framework
- TypeScript - Type-safe JavaScript
- @openai/agents - Official OpenAI Agents SDK (Responses API)
- Zod - Schema validation

**Frontend:**
- React 18 - UI library
- TypeScript - Type-safe JavaScript
- Vite - Build tool and dev server
- Axios - HTTP client

## Important Notes

- ✅ Uses **Responses API** (modern, future-proof)
- ✅ Does **NOT** use deprecated Assistants API
- ✅ Does **NOT** spawn new agents/assistants
- ✅ Full conversation context maintained per thread
- ✅ Thread-based session management
- ⚠️ Threads stored in-memory (lost on server restart)
- 💡 For production: Use persistent storage (Redis/PostgreSQL)

## Next Steps

1. **Persistent Storage**: Implement Redis or PostgreSQL for thread storage
2. **User Authentication**: Add user accounts and associate threads with users
3. **Rate Limiting**: Implement rate limiting to prevent abuse
4. **Streaming**: Add streaming responses for better UX
5. **Error Handling**: Enhanced error handling and user feedback
6. **Monitoring**: Add logging, metrics, and alerting

## License

MIT

## Support

For issues related to:
- OpenAI Agents SDK: [OpenAI Documentation](https://platform.openai.com/docs)
- This application: Open an issue on GitHub

# OpenAI Agent Chat Application

A full-stack application featuring a React frontend and Python FastAPI backend for interacting with OpenAI Assistants API. This application manages conversation threads and provides a clean chat interface without spawning new assistants.

## Features

- Clean, modern chat interface built with React and TypeScript
- Session management using OpenAI threads
- Persistent conversation history via thread IDs
- FastAPI backend with async support
- Uses existing OpenAI Assistant (doesn't create new ones)
- Thread-based conversation continuity
- LocalStorage-based session persistence

## Architecture

```
.
├── backend/          # Python FastAPI server
│   ├── main.py      # API endpoints and OpenAI integration
│   ├── requirements.txt
│   └── .env.example
└── frontend/         # React TypeScript application
    ├── src/
    │   ├── App.tsx   # Main application component
    │   ├── Chat.tsx  # Chat interface component
    │   └── api.ts    # API service layer
    ├── package.json
    └── vite.config.ts
```

## Prerequisites

- Python 3.8 or higher
- Node.js 18 or higher
- OpenAI API key
- OpenAI Assistant ID

## Setup Instructions

### 1. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv

# On Windows
venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI credentials:

```env
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_ASSISTANT_ID=asst_your-assistant-id-here
```

**Finding Your Assistant ID:**
1. Go to [OpenAI Platform](https://platform.openai.com/assistants)
2. Click on your assistant
3. Copy the Assistant ID (starts with `asst_`)

Start the backend server:

```bash
python main.py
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
4. The assistant will respond based on your configured agent instructions
5. Your conversation thread is automatically saved in localStorage
6. Click "New Thread" to start a fresh conversation
7. Click "Clear" to reset the current conversation

## API Endpoints

### POST `/api/chat`
Send a message to the assistant

**Request:**
```json
{
  "message": "Your message here",
  "thread_id": "thread_abc123" // optional
}
```

**Response:**
```json
{
  "response": "Assistant's response",
  "thread_id": "thread_abc123"
}
```

### POST `/api/threads/new`
Create a new conversation thread

**Response:**
```json
{
  "thread_id": "thread_abc123"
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
  "thread_id": "thread_abc123"
}
```

## Configuration

### Backend Configuration

Edit `backend/main.py` to customize:
- CORS origins (default allows localhost:3000 and localhost:5173)
- API endpoints
- Error handling
- Thread metadata storage

### Frontend Configuration

Edit `frontend/vite.config.ts` to customize:
- Development server port
- API proxy configuration
- Build settings

## Session Management

The application uses OpenAI's thread system for conversation continuity:

1. **New Conversation**: When you send your first message without a thread ID, a new thread is automatically created
2. **Thread Persistence**: Thread IDs are stored in browser localStorage
3. **Conversation History**: All messages in a thread are preserved by OpenAI
4. **Thread Retrieval**: Previous conversations can be loaded using the thread ID

## Troubleshooting

### Backend Issues

**Error: "OpenAI API error"**
- Verify your API key in `.env`
- Check your OpenAI account has sufficient credits

**Error: "Assistant run failed"**
- Verify your Assistant ID is correct
- Check the assistant configuration in OpenAI Platform

### Frontend Issues

**Can't connect to backend**
- Ensure backend server is running on port 8000
- Check CORS configuration in `backend/main.py`

**Messages not loading**
- Check browser console for errors
- Verify thread ID is valid
- Clear localStorage and start a new thread

## Development

### Building for Production

**Backend:**
```bash
# The backend runs as-is, but for production:
# - Use a production ASGI server (Gunicorn with Uvicorn workers)
# - Set up proper environment variables
# - Configure database for thread metadata storage
```

**Frontend:**
```bash
cd frontend
npm run build
```

The built files will be in `frontend/dist/`

## Technology Stack

**Backend:**
- FastAPI - Modern Python web framework
- OpenAI Python SDK - Official OpenAI library
- Uvicorn - ASGI server
- Python-dotenv - Environment variable management

**Frontend:**
- React 18 - UI library
- TypeScript - Type-safe JavaScript
- Vite - Build tool and dev server
- Axios - HTTP client

## Notes

- This application uses the **OpenAI Assistants API** with thread management
- It does **not** create new assistants on each request
- All conversations are tied to thread IDs for continuity
- Thread IDs are stored client-side in localStorage
- For production use, consider implementing:
  - User authentication
  - Database-backed thread storage
  - Rate limiting
  - Error logging and monitoring

## License

MIT

## Support

For issues related to:
- OpenAI API: [OpenAI Documentation](https://platform.openai.com/docs)
- This application: Open an issue on GitHub

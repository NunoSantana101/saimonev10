"""
FastAPI backend for OpenAI Agent Frontend
Manages conversation threads and interacts with OpenAI Assistant API
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import openai
import os
from dotenv import load_dotenv
import time

load_dotenv()

app = FastAPI(title="OpenAI Agent API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize OpenAI client
client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# Your assistant ID - replace with your actual assistant ID
ASSISTANT_ID = os.getenv("OPENAI_ASSISTANT_ID", "asst_your_assistant_id_here")


# Request/Response Models
class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    thread_id: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    thread_id: str


class ThreadResponse(BaseModel):
    thread_id: str


# In-memory storage for thread metadata (in production, use a database)
thread_metadata = {}


@app.get("/")
async def root():
    """Health check endpoint"""
    return {"status": "ok", "message": "OpenAI Agent API is running"}


@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Send a message to the OpenAI assistant and get a response.
    If thread_id is provided, continue the existing conversation.
    Otherwise, create a new thread.
    """
    try:
        thread_id = request.thread_id

        # Create a new thread if one doesn't exist
        if not thread_id:
            thread = client.beta.threads.create()
            thread_id = thread.id
            thread_metadata[thread_id] = {
                "created_at": time.time(),
                "message_count": 0
            }

        # Add the user's message to the thread
        client.beta.threads.messages.create(
            thread_id=thread_id,
            role="user",
            content=request.message
        )

        # Update message count
        if thread_id in thread_metadata:
            thread_metadata[thread_id]["message_count"] += 1

        # Run the assistant on the thread
        run = client.beta.threads.runs.create(
            thread_id=thread_id,
            assistant_id=ASSISTANT_ID
        )

        # Wait for the run to complete
        while run.status in ["queued", "in_progress"]:
            time.sleep(0.5)
            run = client.beta.threads.runs.retrieve(
                thread_id=thread_id,
                run_id=run.id
            )

        # Handle different run statuses
        if run.status == "completed":
            # Retrieve the assistant's messages
            messages = client.beta.threads.messages.list(
                thread_id=thread_id,
                order="desc",
                limit=1
            )

            if messages.data:
                assistant_message = messages.data[0]
                response_text = ""

                # Extract text from the message content
                for content in assistant_message.content:
                    if content.type == "text":
                        response_text += content.text.value

                return ChatResponse(
                    response=response_text,
                    thread_id=thread_id
                )
            else:
                raise HTTPException(status_code=500, detail="No response from assistant")

        elif run.status == "requires_action":
            # Handle tool calls if needed
            raise HTTPException(
                status_code=500,
                detail="Assistant requires action - tool calls not implemented in this version"
            )

        elif run.status == "failed":
            raise HTTPException(
                status_code=500,
                detail=f"Assistant run failed: {run.last_error}"
            )

        else:
            raise HTTPException(
                status_code=500,
                detail=f"Unexpected run status: {run.status}"
            )

    except openai.APIError as e:
        raise HTTPException(status_code=500, detail=f"OpenAI API error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@app.post("/api/threads/new", response_model=ThreadResponse)
async def create_thread():
    """Create a new conversation thread"""
    try:
        thread = client.beta.threads.create()
        thread_metadata[thread.id] = {
            "created_at": time.time(),
            "message_count": 0
        }
        return ThreadResponse(thread_id=thread.id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating thread: {str(e)}")


@app.get("/api/threads/{thread_id}/messages")
async def get_thread_messages(thread_id: str, limit: int = 20):
    """Retrieve message history for a thread"""
    try:
        messages = client.beta.threads.messages.list(
            thread_id=thread_id,
            order="asc",
            limit=limit
        )

        formatted_messages = []
        for msg in messages.data:
            content_text = ""
            for content in msg.content:
                if content.type == "text":
                    content_text += content.text.value

            formatted_messages.append({
                "role": msg.role,
                "content": content_text,
                "created_at": msg.created_at
            })

        return {"messages": formatted_messages}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving messages: {str(e)}")


@app.delete("/api/threads/{thread_id}")
async def delete_thread(thread_id: str):
    """Delete a conversation thread"""
    try:
        client.beta.threads.delete(thread_id)
        if thread_id in thread_metadata:
            del thread_metadata[thread_id]
        return {"status": "deleted", "thread_id": thread_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting thread: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

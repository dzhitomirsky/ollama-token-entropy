# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a full-stack TypeScript chat application with React frontend, Express backend, nginx reverse proxy, and Ollama integration. The app includes **token-level logprobs visualization and entropy analysis** for understanding LLM output confidence.

## Architecture

The application consists of 4 services orchestrated by Docker Compose:

### 1. Ollama Service
- **docker-compose.yml**: Defines the Ollama service with NVIDIA GPU support
  - Exposes port 11434 for Ollama API access
  - Mounts `./ollama_models` volume to persist downloaded models
  - Uses custom entrypoint script for initialization

- **entrypoint.sh**: Custom initialization script that:
  1. Starts `ollama serve` in the background
  2. Waits for server initialization (10 seconds)
  3. Pulls the qwen3.5:9b model if not already cached
  4. Keeps container running via the server process

- **ollama_models/**: Volume directory for persisting Ollama models and configuration

### 2. Backend Service (Express/TypeScript)
- **Location**: `backend/`
- **Port**: 3001
- **Purpose**: REST API for chat interactions with Ollama, including logprobs collection
- **Key Features**:
  - Streaming chat responses via `/api/chat`
  - Model listing via `/api/models`
  - Token-level logprobs forwarding from Ollama
  - CORS-enabled for frontend access

**Directory Structure**:
```
backend/
├── src/
│   ├── index.ts                 # Express app entry point
│   ├── config/environment.ts    # Environment configuration
│   ├── controllers/chatController.ts
│   ├── services/ollamaService.ts
│   ├── routes/chatRoutes.ts
│   ├── middleware/
│   │   ├── cors.ts
│   │   └── errorHandler.ts
│   └── types/index.ts
├── Dockerfile.dev               # Development container
├── package.json
└── tsconfig.json
```

### 3. Frontend Service (React/Vite/TypeScript)
- **Location**: `frontend/`
- **Port**: 5173
- **Purpose**: Interactive chat UI with token entropy visualization
- **Key Features**:
  - Real-time streaming chat interface
  - Markdown rendering with code syntax highlighting
  - Model selection and parameter controls (temperature, top_p)
  - Token-level logprobs collection toggle
  - Token entropy chart showing model confidence per token
  - Top alternative tokens display
  - Hot reload for rapid development

**Directory Structure**:
```
frontend/
├── src/
│   ├── main.tsx
│   ├── App.tsx                  # Main application component
│   ├── components/
│   │   ├── Chat/
│   │   │   ├── ChatContainer.tsx
│   │   │   ├── MessageList.tsx
│   │   │   ├── ChatMessage.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   ├── ModelSelector.tsx
│   │   │   └── LogProbsView.tsx
│   │   ├── Controls/
│   │   │   └── ParameterControls.tsx
│   │   └── Visualization/
│   │       ├── TokenEntropyChart.tsx
│   │       └── LogProbsTable.tsx
│   ├── hooks/useChat.ts          # Main chat state management
│   ├── services/api.ts           # API client
│   ├── types/chat.ts
│   └── styles/globals.css
├── Dockerfile.dev
├── package.json
├── vite.config.ts
└── index.html
```

### 4. Nginx Service
- **Location**: `nginx/`
- **Port**: 80
- **Purpose**: Reverse proxy for unified access
- **Routes**:
  - `/` → Frontend (Vite dev server with HMR support)
  - `/api/` → Backend (with streaming support)

**Configuration**:
- `nginx/nginx.conf`: Main nginx configuration
- `nginx/default.conf`: Routing and proxy settings
  - Streaming support via `proxy_buffering off`
  - WebSocket support for Vite HMR

## Network Architecture

All services communicate via the `app-network` Docker bridge network:
```
Client (Browser)
    ↓
nginx:80
    ↓ /api/* → backend:3001 → ollama:11434
    ↓ /* → frontend:5173
```

## Common Commands

### Docker Operations

```bash
# Start all services
docker compose up -d

# View logs for all services
docker compose logs -f

# View logs for specific service
docker compose logs -f ollama
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f nginx

# Stop all services
docker compose down

# Restart all services
docker compose restart

# Rebuild and restart (after code changes)
docker compose up -d --build

# Rebuild specific service
docker compose up -d --build backend
```

### Development Workflow

```bash
# Start all services in development mode
docker compose up -d

# Access the application
# - Full app (via nginx): http://localhost
# - Frontend only: http://localhost:5173
# - Backend API: http://localhost:3001

# Hot reload is enabled:
# - Edit frontend/src/** → Browser auto-refreshes
# - Edit backend/src/** → Server auto-restarts
```

### API Testing

```bash
# Test backend health
curl http://localhost:3001/api/health
# Response: {"status":"ok"}

# List available models
curl http://localhost:3001/api/models
# Response: {"models":["qwen3.5:9b",...]}

# Test chat without logprobs
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "model": "qwen3.5:9b",
    "messages": [{"role": "user", "content": "Hello"}],
    "stream": true
  }'

# Test chat with logprobs
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "model": "qwen3.5:9b",
    "messages": [{"role": "user", "content": "Hi"}],
    "stream": true,
    "logprobs": true,
    "top_logprobs": 5
  }'

# Test Ollama directly
curl http://localhost:11434/api/tags
curl http://localhost:11434/api/version
```

### Prerequisites

The host system requires:
- NVIDIA GPU with drivers installed
- NVIDIA Container Toolkit (`nvidia-container-toolkit` package)
- Docker with GPU support configured

## API Endpoints

### Backend API (`http://localhost:3001/api`)

**GET /api/health**
- Health check endpoint
- Response: `{"status":"ok"}`

**GET /api/models**
- List available Ollama models
- Response: `{"models":["qwen3.5:9b",...]}`

**POST /api/chat**
- Streaming chat endpoint
- Request body:
  ```json
  {
    "model": "qwen3.5:9b",
    "messages": [
      {"role": "user", "content": "Your message"}
    ],
    "stream": true,
    "options": {
      "temperature": 0.7,
      "top_p": 0.9
    },
    "logprobs": true,        // Optional: enable logprobs
    "top_logprobs": 5        // Optional: number of top alternatives
  }
  ```
- Response: JSONL stream (one JSON object per line)
  ```json
  {"model":"qwen3.5:9b","message":{"role":"assistant","content":"Hello"},"logprobs":{"content":[{"token":"Hello","logprob":-0.5,"top_logprobs":[...]}]},"done":false}
  {"model":"qwen3.5:9b","message":{"role":"assistant","content":"!"},"logprobs":{"content":[{"token":"!","logprob":-0.2,"top_logprobs":[...]}]},"done":true}
  ```

## Model Configuration

To use a different model, edit `entrypoint.sh:13` and change the model name in the `ollama pull` command. The model will be downloaded on next container start if not already cached in `./ollama_models`.

## Adding New Features

### Backend
1. Add new routes in `backend/src/routes/`
2. Create controllers in `backend/src/controllers/`
3. Add services in `backend/src/services/`
4. Update types in `backend/src/types/`

### Frontend
1. Add components in `frontend/src/components/`
2. Create hooks in `frontend/src/hooks/`
3. Update types in `frontend/src/types/`
4. Add styles in `frontend/src/styles/`

Changes are automatically picked up by hot reload in development mode.

## Troubleshooting

**Backend can't connect to Ollama**
- Ensure ollama service is running: `docker compose ps`
- Check ollama logs: `docker compose logs ollama`
- Verify network: All services should be on `app-network`

**Frontend blank page**
- Check browser console for errors
- Verify nginx routing: `docker compose logs nginx`
- Check CORS settings in `backend/src/middleware/cors.ts`

**Streaming not working**
- Confirm `proxy_buffering off` in `nginx/default.conf`
- Check backend streaming implementation in `ollamaService.ts`

**Hot reload not working**
- Verify volume mounts in `docker-compose.yml`
- Ensure `node_modules` is excluded from volume mount
- Check file permissions on host

**LogProbs not appearing**
- Verify logprobs toggle is enabled in UI
- Check Ollama version supports logprobs (v0.1.26+)
- Inspect backend logs for Ollama API errors
- Check browser Network tab for logprobs in response chunks

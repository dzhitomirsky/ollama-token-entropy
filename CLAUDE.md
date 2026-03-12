# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This project uses Docker Compose to run Ollama with GPU acceleration for the qwen3.5:9b language model. The setup automatically downloads and serves the model on container startup.

## Architecture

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

## Common Commands

### Docker Operations

```bash
# Start Ollama service
docker compose up -d

# View logs and model download progress
docker compose logs -f ollama

# Stop service
docker compose down

# Restart service
docker compose restart

# Rebuild and restart (after entrypoint changes)
docker compose up -d --force-recreate
```

### Testing Ollama API

```bash
# Test model generation
curl http://localhost:11434/api/generate -d '{
  "model": "qwen3.5:9b",
  "prompt": "Hello, how are you?"
}'

# List available models
curl http://localhost:11434/api/tags

# Check if service is running
curl http://localhost:11434/api/version
```

### Prerequisites

The host system requires:
- NVIDIA GPU with drivers installed
- NVIDIA Container Toolkit (`nvidia-container-toolkit` package)
- Docker with GPU support configured

## Model Configuration

To use a different model, edit `entrypoint.sh:13` and change the model name in the `ollama pull` command. The model will be downloaded on next container start if not already cached in `./ollama_models`.

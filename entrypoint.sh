#!/bin/sh

# Model to pull (configurable via environment variable)
MODEL_NAME="${OLLAMA_MODEL:-qwen3.5:9b}"

# Start ollama serve in the background
/bin/ollama serve &
SERVER_PID=$!

# Wait for the server to be ready
echo "Waiting for Ollama server to start..."
sleep 10

# Pull the model
echo "Pulling ${MODEL_NAME} model..."
/bin/ollama pull "${MODEL_NAME}"

echo "Model ready! Ollama is running."

# Keep the container running by waiting for the server process
wait $SERVER_PID

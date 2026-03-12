#!/bin/sh

# Start ollama serve in the background
/bin/ollama serve &
SERVER_PID=$!

# Wait for the server to be ready
echo "Waiting for Ollama server to start..."
sleep 10

# Pull the model
echo "Pulling qwen3.5:9b model..."
/bin/ollama pull qwen3.5:9b

echo "Model ready! Ollama is running."

# Keep the container running by waiting for the server process
wait $SERVER_PID

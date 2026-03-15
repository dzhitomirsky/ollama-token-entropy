# Ollama Token Entropy Analyzer

A chat interface for Ollama that visualizes token-level log probabilities and entropy. See how confident (or uncertain) the model is about each token it generates.

Built for educational purposes to better understand how LLMs work under the hood.

## What it does

- Chat with any Ollama model
- See probability heatmaps for each generated token (red = low confidence, green = high confidence)
- View thinking tokens separately from the response (for models that support it)
- Analyze entropy charts and detailed token statistics in the sidebar
- Adjust temperature and top_p parameters in real-time

## How does it look

![screenshot1](screenshots/screenshot1.png)
![screenshot2](screenshots/screenshot1.png)

## Requirements

- Docker and Docker Compose
- For GPU acceleration: NVIDIA GPU with [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/install-guide.html)

## Quick Start

```bash
# Clone the repo
git clone https://github.com/yourusername/ollama-token-entropy.git
cd ollama-token-entropy

# Start everything
docker compose up -d

# Wait for the model to download (check progress with)
docker compose logs -f ollama

# Open http://localhost in your browser
```

The default model is `qwen3.5:9b`. To use a different model, edit `docker-compose.yml`:

```yaml
environment:
  - OLLAMA_MODEL=llama3:8b  # or any other Ollama model
```

## Running without a GPU

If you don't have an NVIDIA GPU, remove the GPU configuration from `docker-compose.yml`:

```yaml
ollama:
  image: ollama/ollama:latest
  container_name: ollama
  volumes:
    - ./ollama_models:/root/.ollama
    - ./entrypoint.sh:/entrypoint.sh
  ports:
    - "11434:11434"
  # Remove or comment out the 'deploy' section below:
  # deploy:
  #   resources:
  #     reservations:
  #       devices:
  #         - driver: nvidia
  #           count: all
  #           capabilities: [gpu]
  environment:
    # - NVIDIA_VISIBLE_DEVICES=all  # Remove this line too
    - OLLAMA_MODEL=qwen3.5:9b
  entrypoint: ["/bin/sh", "/entrypoint.sh"]
```

It will run on CPU, which is slower but works fine for experimentation.

## Architecture

```
Browser → nginx:80 → frontend:5173 (React/Vite)
                  → backend:3001 (Express) → ollama:11434
```

All services run in Docker containers on a shared network. Hot reload is enabled for development.

## Useful commands

```bash
# View logs
docker compose logs -f              # all services
docker compose logs -f frontend     # just frontend

# Restart after config changes
docker compose down && docker compose up -d

# Rebuild after code changes (hot reload usually handles this)
docker compose up -d --build
```

## How token entropy works

When an LLM generates text, it doesn't just pick the "best" token—it calculates probabilities for all possible tokens and samples from that distribution. The log probability (logprob) tells you how likely the model thought each token was:

- **logprob ≈ 0**: The model was very confident (probability close to 100%)
- **logprob ≈ -2.3**: About 10% probability
- **logprob ≈ -4.6**: About 1% probability

High entropy means the model was uncertain between multiple options. Low entropy means it was confident. This tool lets you see these values for every token in the response.

## Disclaimer

This project was built for **educational purposes only**. It's meant to help understand how language models work, not for production use.

## License

MIT

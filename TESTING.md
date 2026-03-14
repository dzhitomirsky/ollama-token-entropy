# Testing Guide

## System Status

All services have been successfully built and deployed:

```bash
$ docker compose ps
NAME                   IMAGE                           STATUS
ollama                 ollama/ollama:latest            Up
ollama-chat-backend    ollama-token-entropy-backend    Up
ollama-chat-frontend   ollama-token-entropy-frontend   Up
ollama-chat-nginx      nginx:alpine                    Up
```

## Quick Verification Tests

### 1. Backend Health Check
```bash
curl http://localhost:3001/api/health
# Expected: {"status":"ok"}
```

### 2. Models List
```bash
curl http://localhost:3001/api/models
# Expected: {"models":["qwen3.5:9b"]}
```

### 3. Streaming Chat (Without LogProbs)
```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "model": "qwen3.5:9b",
    "messages": [{"role": "user", "content": "Count to 3"}],
    "stream": true
  }'
# Expected: JSONL stream of response chunks
```

### 4. Streaming Chat (With LogProbs)
```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "model": "qwen3.5:9b",
    "messages": [{"role": "user", "content": "Hi"}],
    "stream": true,
    "logprobs": true,
    "top_logprobs": 5
  }'
# Expected: JSONL stream with logprobs data in each chunk
# Each chunk should include: {"logprobs":[{"token":"...","logprob":-0.5,"top_logprobs":[...]}]}
```

### 5. Nginx Routing (Backend)
```bash
curl http://localhost/api/health
# Expected: {"status":"ok"}
```

### 6. Nginx Routing (Frontend)
```bash
curl -I http://localhost/
# Expected: HTTP/1.1 200 OK with Content-Type: text/html
```

## Frontend UI Testing

### Access the Application
Open your browser to: **http://localhost**

### Test Basic Chat
1. The page should load with the header "Ollama Chat with Token Entropy Analysis"
2. You should see:
   - Model selector dropdown (pre-selected: qwen3.5:9b)
   - Temperature slider (default: 0.70)
   - Top P slider (default: 0.90)
   - "Collect LogProbs" checkbox (unchecked by default)
   - Empty chat area
   - Text input at the bottom

3. Type a message like "Hello, how are you?" and click Send
4. The message should appear on the right (blue background)
5. The response should stream in on the left (white background)
6. Markdown formatting should work (try "Write a Python hello world")

### Test LogProbs Collection
1. Check the "Collect LogProbs" checkbox
2. Set "Top LogProbs Count" to 5
3. Send a message like "Count to 5"
4. The response should stream in as normal
5. Below the assistant message, you should see a button: "Show Token Probabilities (N tokens)"
6. Click the button to expand logprobs view
7. You should see:
   - Color-coded tokens (green=high confidence, red=low confidence)
   - Token details with probabilities
   - Top 3 alternative tokens for each token (first 20 tokens shown)

### Test Token Analysis Sidebar
1. With logprobs enabled, send another message
2. Click on the assistant message
3. A sidebar should open on the right showing:
   - **Token Entropy Chart**: Line graph of entropy per token position
     - X-axis: token position
     - Y-axis: entropy value
     - Hover over points to see token text and exact values
   - **Token Probability Table**: Detailed table with columns:
     - Position | Token | LogProb | Probability | Top Alternatives | Action
   - Sort buttons: "Sort by Position" and "Sort by Probability"
   - Copy button for each row

### Test Parameter Controls
1. Adjust the Temperature slider (0 to 2)
   - Lower values (0.1-0.5): More deterministic responses
   - Higher values (1.5-2.0): More creative/random responses
2. Adjust the Top P slider (0 to 1)
   - Lower values: Narrower token selection
   - Higher values: Wider token selection
3. Send messages with different parameter settings
4. Compare the logprobs entropy - higher temperature should show higher entropy

### Test Hot Reload
**Frontend Hot Reload:**
1. Edit `frontend/src/App.tsx`
2. Change the header text from "Ollama Chat with Token Entropy Analysis" to "Test Hot Reload"
3. Save the file
4. Browser should auto-refresh within 1-2 seconds
5. You should see the new header text

**Backend Hot Reload:**
1. Edit `backend/src/index.ts`
2. Add a console.log after the "Server running" line:
   ```typescript
   console.log('Hot reload test - timestamp:', new Date().toISOString());
   ```
3. Save the file
4. Check logs: `docker compose logs -f backend`
5. You should see the server restart and the new log message appear

## Troubleshooting Tests

### Test 1: Backend Can't Connect to Ollama
```bash
# Check if ollama is running
docker compose ps ollama
# Should show: Up

# Test ollama directly
curl http://localhost:11434/api/version
# Should return version info

# Check network connectivity
docker compose exec backend ping -c 2 ollama
# Should show successful pings
```

### Test 2: CORS Issues
```bash
# Check backend CORS settings
docker compose logs backend | grep -i cors
# Should show no CORS errors

# Test CORS headers
curl -I -H "Origin: http://localhost" http://localhost:3001/api/health
# Should include: Access-Control-Allow-Origin: http://localhost
```

### Test 3: Streaming Not Working
```bash
# Check nginx buffering settings
docker compose exec nginx cat /etc/nginx/conf.d/default.conf | grep buffering
# Should show: proxy_buffering off;

# Test streaming directly to backend (bypassing nginx)
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"model":"qwen3.5:9b","messages":[{"role":"user","content":"Hi"}],"stream":true}' \
  --no-buffer
# Should stream chunks in real-time
```

### Test 4: LogProbs Not Appearing
**Check Ollama Version:**
```bash
docker compose exec ollama ollama --version
# Logprobs require Ollama v0.1.26 or higher
```

**Check Request/Response:**
1. Open browser DevTools (F12)
2. Go to Network tab
3. Enable logprobs and send a message
4. Find the `/api/chat` request
5. Check request payload - should include `"logprobs": true, "top_logprobs": 5`
6. Check response - should include `logprobs` array in chunks

**Check Backend Logs:**
```bash
docker compose logs backend | grep -i error
# Should show no errors related to logprobs
```

## Performance Tests

### Test Concurrent Requests
```bash
# Send 5 concurrent chat requests
for i in {1..5}; do
  curl -X POST http://localhost:3001/api/chat \
    -H "Content-Type: application/json" \
    -d "{\"model\":\"qwen3.5:9b\",\"messages\":[{\"role\":\"user\",\"content\":\"Test $i\"}],\"stream\":true}" &
done
wait
# All should complete successfully
```

### Test Large Messages
```bash
# Test with a longer prompt
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "model": "qwen3.5:9b",
    "messages": [{
      "role": "user",
      "content": "Write a detailed explanation of how neural networks work, including backpropagation, activation functions, and optimization techniques."
    }],
    "stream": true,
    "logprobs": true,
    "top_logprobs": 3
  }' | wc -l
# Should return many lines of streaming chunks
```

## Expected Logprobs Data Format

Each streaming chunk with logprobs should look like:
```json
{
  "model": "qwen3.5:9b",
  "created_at": "2026-03-14T20:42:26.582276825Z",
  "message": {
    "role": "assistant",
    "content": "Hello"
  },
  "done": false,
  "logprobs": [
    {
      "token": "Hello",
      "logprob": -0.349658,
      "bytes": [72, 101, 108, 108, 111],
      "top_logprobs": [
        {
          "token": "Hello",
          "logprob": -0.349658,
          "bytes": [72, 101, 108, 108, 111]
        },
        {
          "token": "Hi",
          "logprob": -1.267339,
          "bytes": [72, 105]
        },
        {
          "token": "Hey",
          "logprob": -4.770856,
          "bytes": [72, 101, 121]
        }
      ]
    }
  ]
}
```

## Success Criteria

All tests pass when:
- ✅ All 4 services are running (`docker compose ps`)
- ✅ Backend health check returns 200 OK
- ✅ Models endpoint returns list of models
- ✅ Chat streaming works without errors
- ✅ LogProbs are collected when enabled
- ✅ Frontend loads at http://localhost
- ✅ Chat UI sends and receives messages
- ✅ Markdown rendering works
- ✅ Token probabilities display with color coding
- ✅ Entropy chart visualizes token confidence
- ✅ LogProbs table shows detailed token data
- ✅ Hot reload works for both frontend and backend
- ✅ Nginx routes requests correctly
- ✅ No CORS errors in browser console

## Next Steps

Once all tests pass, you can:
1. Experiment with different models (edit `entrypoint.sh`)
2. Add conversation persistence
3. Implement stop generation button
4. Add export functionality for logprobs data
5. Create additional visualizations (heatmap, distribution histogram)
6. Add perplexity calculation
7. Implement dark mode

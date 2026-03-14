import express from 'express';
import { config } from './config/environment';
import { corsMiddleware } from './middleware/cors';
import { errorHandler } from './middleware/errorHandler';
import chatRoutes from './routes/chatRoutes';

const app = express();

// Middleware
app.use(corsMiddleware);
app.use(express.json());

// Routes
app.use('/api', chatRoutes);

// Error handler
app.use(errorHandler);

// Start server
app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
  console.log(`Environment: ${config.nodeEnv}`);
  console.log(`Ollama URL: ${config.ollamaBaseUrl}`);
});

import { Router } from 'express';
import { handleStreamChat, getModels, healthCheck } from '../controllers/chatController';

const router = Router();

router.post('/chat', handleStreamChat);
router.get('/models', getModels);
router.get('/health', healthCheck);

export default router;

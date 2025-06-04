import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { validateRunRequest } from './validation';
import { Database } from './database';
import { Cache } from './cache';
import { ToolService } from './tools';
import { LLMService } from './llm';
import { RunRequest, RunResponse } from './types';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Services
const db = new Database();
const cache = new Cache();
const toolService = new ToolService();
const llmService = new LLMService();

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Main endpoint
app.post('/run', async (req, res) => {
  try {
    // Validate request
    const validation = validateRunRequest(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request: ' + validation.error.errors.map(e => e.message).join(', ')
      } as RunResponse);
    }

    const { prompt, tool }: RunRequest = validation.data;

    // Execute tool
    let toolResult: any;
    try {
      if (tool === 'web-search') {
        toolResult = await toolService.webSearch(prompt);
      } else if (tool === 'calculator') {
        toolResult = await toolService.calculate(prompt);
      } else {
        throw new Error('Unknown tool');
      }
    } catch (toolError: any) {
      return res.status(400).json({
        success: false,
        error: `Tool error: ${toolError.message}`
      } as RunResponse);
    }

    // Generate LLM response
    const { response, tokens } = await llmService.generateResponse(prompt, toolResult, tool);

    // Save to database
    const runData = {
      timestamp: new Date(),
      prompt,
      tool,
      tokens_used: tokens,
      response,
      user_id: 'anonymous'
    };

    await db.saveRun(runData);

    // Update cache
    const recentRuns = await db.getRecentRuns('anonymous', 10);
    await cache.cacheUserRuns('anonymous', recentRuns);

    // Return response
    res.json({
      success: true,
      result: response,
      timestamp: new Date().toISOString()
    } as RunResponse);

  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as RunResponse);
  }
});

// Get recent runs
app.get('/runs', async (req, res) => {
  try {
    const userId = 'anonymous';
    
    // Try cache first
    let runs = await cache.getCachedUserRuns(userId);
    
    if (!runs) {
      runs = await db.getRecentRuns(userId, 10);
      await cache.cacheUserRuns(userId, runs);
    }

    res.json({ success: true, runs });
  } catch (error) {
    console.error('Error fetching runs:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch runs' });
  }
});

// Initialize services and start server
async function startServer() {
  try {
    await db.init();
    await cache.init();
    
    app.listen(port, () => {
      console.log(`✅ Server running on port ${port}`);
      console.log(`🚀 Health check: http://localhost:${port}/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  await db.close();
  await cache.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  await db.close();
  await cache.close();
  process.exit(0);
});

startServer();

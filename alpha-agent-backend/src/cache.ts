import { createClient } from "redis";
import { AgentRun } from "./types";

export class Cache {
  private client;

  constructor() {
    this.client = createClient({
      url: process.env.REDIS_URL,
    });
  }

  async init() {
    await this.client.connect();
  }

  async cacheUserRuns(userId: string, runs: AgentRun[]) {
    const key = `user:${userId}:runs`;
    await this.client.setEx(key, 300, JSON.stringify(runs)); // Cache for 5 minutes
  }

  async getCachedUserRuns(userId: string): Promise<AgentRun[] | null> {
    const key = `user:${userId}:runs`;
    const cached = await this.client.get(key);
    return cached ? JSON.parse(cached) : null;
  }

  async close() {
    await this.client.disconnect();
  }
}
import { Pool } from 'pg';
import { AgentRun } from './types';

export class Database {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    });
  }

  async init() {
    await this.createTables();
  }

  private async createTables() {
    const query = `
      CREATE TABLE IF NOT EXISTS agent_runs (
        id SERIAL PRIMARY KEY,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        prompt TEXT NOT NULL,
        tool VARCHAR(50) NOT NULL,
        tokens_used INTEGER DEFAULT 0,
        response TEXT NOT NULL,
        user_id VARCHAR(100) DEFAULT 'anonymous'
      );
    `;
    await this.pool.query(query);
  }

  async saveRun(run: Omit<AgentRun, 'id'>): Promise<number> {
    const query = `
      INSERT INTO agent_runs (timestamp, prompt, tool, tokens_used, response, user_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id;
    `;
    const values = [
      run.timestamp,
      run.prompt,
      run.tool,
      run.tokens_used,
      run.response,
      run.user_id || 'anonymous'
    ];
    
    const result = await this.pool.query(query, values);
    return result.rows[0].id;
  }

  async getRecentRuns(userId: string = 'anonymous', limit: number = 10): Promise<AgentRun[]> {
    const query = `
      SELECT * FROM agent_runs 
      WHERE user_id = $1 
      ORDER BY timestamp DESC 
      LIMIT $2;
    `;
    const result = await this.pool.query(query, [userId, limit]);
    return result.rows;
  }

  async close() {
    await this.pool.end();
  }
}
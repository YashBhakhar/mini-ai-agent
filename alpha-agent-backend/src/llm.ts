import axios from 'axios';

export class LLMService {
  private openaiKey: string | undefined;
  private geminiKey: string | undefined;

  constructor() {
    this.openaiKey = process.env.OPENAI_API_KEY;
    this.geminiKey = process.env.GEMINI_API_KEY;
  }

  async generateResponse(prompt: string, toolResult: any, tool: string): Promise<{ response: string; tokens: number }> {
    const systemPrompt = this.buildSystemPrompt(tool, toolResult);
    const userPrompt = prompt;
    try {
      if (this.openaiKey) {
        return await this.callOpenAI(systemPrompt, userPrompt);
      } else if (this.geminiKey) {
        return await this.callGemini(systemPrompt, userPrompt);
      } else {
        // Fallback without LLM
        return this.createFallbackResponse(tool, toolResult);
      }
    } catch (error) {
      console.error('LLM Error:');
      return this.createFallbackResponse(tool, toolResult);
    }
  }

  private buildSystemPrompt(tool: string, toolResult: any): string {
    if (tool === 'web-search') {
      return `You are a helpful assistant. Based on the search result provided, remove unnessary data add some relevant data and make it redable and friendly response. Search result: ${JSON.stringify(toolResult)}`;
    } else if (tool === 'calculator') {
      return `You are a helpful assistant. Based on the calculation result provided, give a friendly response explaining the answer. Result: ${toolResult}`;
    }
    return 'You are a helpful assistant.';
  }

  private async callOpenAI(systemPrompt: string, userPrompt: string): Promise<{ response: string; tokens: number }> {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 200,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${this.openaiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      response: response.data.choices[0].message.content,
      tokens: response.data.usage.total_tokens
    };
  }

  private async callGemini(systemPrompt: string, userPrompt: string): Promise<{ response: string; tokens: number }> {
    
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${this.geminiKey}`,
      {
        contents: [{
          parts: [{
            text: `${systemPrompt}\n\nUser: ${userPrompt}`
          }]
        }]
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    console.log(response)

    return {
      response: response.data.candidates[0].content.parts[0].text,
      tokens: response.data.usageMetadata?.totalTokenCount || 0
    };
  }

  private createFallbackResponse(tool: string, toolResult: any): { response: string; tokens: number } {
    if (tool === 'web-search') {
      return {
        response: `Based on my search, I found: "${toolResult.title}". You can learn more at: ${toolResult.link}`,
        tokens: 0
      };
    } else if (tool === 'calculator') {
      return {
        response: `The answer to your calculation is: ${toolResult}`,
        tokens: 0
      };
    }
    return {
      response: 'Task completed successfully.',
      tokens: 0
    };
  }
}

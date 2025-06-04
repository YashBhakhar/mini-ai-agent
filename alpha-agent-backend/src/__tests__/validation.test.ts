import { validateRunRequest } from '../validation';

describe('Validation', () => {
  describe('validateRunRequest', () => {
    it('should validate correct request', () => {
      const validRequest = {
        prompt: 'What is 2+2?',
        tool: 'calculator'
      };

      const result = validateRunRequest(validRequest);
      expect(result.success).toBe(true);
      expect(result.data).toEqual(validRequest);
    });

    it('should reject empty prompt', () => {
      const invalidRequest = {
        prompt: '',
        tool: 'calculator'
      };

      const result = validateRunRequest(invalidRequest);
      expect(result.success).toBe(false);
    });

    it('should reject long prompt', () => {
      const invalidRequest = {
        prompt: 'a'.repeat(501),
        tool: 'calculator'
      };

      const result = validateRunRequest(invalidRequest);
      expect(result.success).toBe(false);
    });

    it('should reject invalid tool', () => {
      const invalidRequest = {
        prompt: 'Hello',
        tool: 'invalid-tool'
      };

      const result = validateRunRequest(invalidRequest);
      expect(result.success).toBe(false);
    });
  });
});
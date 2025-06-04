import { ToolService } from "../tools";

describe("ToolService", () => {
  let toolService: ToolService;

  beforeEach(() => {
    toolService = new ToolService();
  });

  describe("calculate", () => {
    it("should calculate simple expressions", async () => {
      expect(await toolService.calculate("2+2")).toBe(4);
      expect(await toolService.calculate("10*5")).toBe(50);
      expect(await toolService.calculate("(5+3)*2")).toBe(16);
    });

    it("should handle decimal numbers", async () => {
      expect(await toolService.calculate("3.14*2")).toBe(6.28);
    });

    it("should reject invalid expressions", async () => {
      await expect(toolService.calculate('alert("test")')).rejects.toThrow();
      await expect(
        toolService.calculate('console.log("hack")')
      ).rejects.toThrow();
    });
  });

  describe("webSearch", () => {
    it("should return search result structure", async () => {
      const result = await toolService.webSearch("OpenAI");

      expect(result).toHaveProperty("title");
      expect(result).toHaveProperty("link");
      expect(result).toHaveProperty("snippet");
      expect(typeof result.title).toBe("string");
      expect(typeof result.link).toBe("string");
    });
  });
});

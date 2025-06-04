import axios from "axios";
import { SearchResult } from "./types";

export class ToolService {
  async webSearch(query: string): Promise<SearchResult> {
    try {
      // Using DuckDuckGo Instant Answer API (free)
      const response = await axios.get(`https://api.duckduckgo.com/`, {
        params: {
          q: query,
          format: "json",
          no_html: "1",
          skip_disambig: "1",
        },
      });

      const data = response.data;

      if (data.Abstract && data.AbstractText) {
        return {
          title: data.Heading || "Search Result",
          link: data.AbstractURL || "#",
          snippet: data.AbstractText,
        };
      }

      // If no abstract, try related topics
      if (data.RelatedTopics && data.RelatedTopics.length > 0) {
        const first = data.RelatedTopics[0];
        return {
          title: first.Text ? first.Text.substring(0, 100) : "Search Result",
          link: first.FirstURL || "#",
          snippet: first.Text || "No description available",
        };
      }

      // Fallback result
      return {
        title: "Search completed",
        link: `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
        snippet: `Search results for: ${query}`,
      };
    } catch (error) {
      console.error("Search error:", error);
      return {
        title: "Search Error",
        link: "#",
        snippet: "Unable to complete search at this time",
      };
    }
  }

  async calculate(expression: string): Promise<number> {
    try {
      // Basic safe calculator - only allow numbers, operators, parentheses, and spaces
      const safeExpression = expression.replace(/[^0-9+\-*/().\s]/g, "");

      if (!safeExpression || safeExpression !== expression) {
        throw new Error("Invalid characters in expression");
      }

      // Use Function constructor for safe evaluation (better than eval)
      const result = new Function(`"use strict"; return (${safeExpression})`)();

      if (typeof result !== "number" || !isFinite(result)) {
        throw new Error("Invalid calculation result");
      }

      return result;
    } catch (error: any) {
      throw new Error(`Calculation error: ${error.message}`);
    }
  }
}

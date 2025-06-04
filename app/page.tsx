"use client";

import { useState } from "react";

type Tool = "web-search" | "calculator";

interface RunRequest {
  prompt: string;
  tool: Tool;
}

interface RunResponse {
  success: boolean;
  result?: string;
  error?: string;
  timestamp?: string;
}

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [tool, setTool] = useState<Tool>("web-search");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!prompt.trim()) {
      setError("Please enter a prompt");
      return;
    }

    if (prompt.length > 500) {
      setError("Prompt must be 500 characters or less");
      return;
    }

    setIsLoading(true);
    setError("");
    setResult("");

    try {
      const response = await fetch("http://localhost:3001/run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt, tool } as RunRequest),
      });

      const data: RunResponse = await response.json();

      if (data.success && data.result) {
        setResult(data.result);
      } else {
        setError(data.error || "Something went wrong");
      }
    } catch (err) {
      setError(
        "Failed to connect to backend. Make sure the server is running."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Alpha Agent Runner
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Prompt Input */}
            <div>
              <label
                htmlFor="prompt"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Instruction
              </label>
              <textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Enter your instruction here..."
                rows={4}
                maxLength={500}
                className="w-full px-3 text-black py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
              <div className="text-right text-sm text-gray-500 mt-1">
                {prompt.length}/500
              </div>
            </div>

            {/* Tool Selection */}
            <div>
              <label
                htmlFor="tool"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Tool
              </label>
              <select
                id="tool"
                value={tool}
                onChange={(e) => setTool(e.target.value as Tool)}
                className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="web-search">Web Search</option>
                <option value="calculator">Calculator</option>
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? "Running..." : "Run"}
            </button>
          </form>

          {/* Results */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-md">
              <div className="text-red-700">
                <strong>Error:</strong> {error}
              </div>
            </div>
          )}

          {result && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-md">
              <h3 className="text-lg font-medium text-green-900 mb-2">
                Result:
              </h3>
              <div className="text-green-700 whitespace-pre-wrap">{result}</div>
            </div>
          )}

          {isLoading && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                <span className="text-blue-700">
                  Processing your request...
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

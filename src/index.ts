import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "total-recall",
  version: "1.0.0",
});

server.registerTool(
  "remember",
  {
    description: "Save a new piece of information to long-term memory",
    inputSchema: z.object({
      content: z.string().describe("The content to remember"),
      tags: z.array(z.string()).describe("Tags to categorize the memory"),
      importance: z.number().min(1).max(5).describe("Importance level (1-5)"),
    }),
  },
  async ({ content, tags, importance }) => {
    return {
      content: [{ type: "text", text: `Stored memory: ${content}` }],
    };
  }
);

server.registerTool(
  "recall",
  {
    description: "Search for relevant memories based on a query",
    inputSchema: z.object({
      query: z.string().describe("The search query"),
      limit: z.number().optional().describe("Max number of results to return"),
      filter_tags: z.array(z.string()).optional().describe("Filter by tags"),
    }),
  },
  async ({ query, limit, filter_tags }) => {
    return {
      content: [{ type: "text", text: `Searching for: ${query}` }],
    };
  }
);

server.registerTool(
  "forget",
  {
    description: "Remove a specific memory entry",
    inputSchema: z.object({
      memory_id: z.string().describe("The ID of the memory to remove"),
    }),
  },
  async ({ memory_id }) => {
    return {
      content: [{ type: "text", text: `Forgot memory: ${memory_id}` }],
    };
  }
);

server.registerTool(
  "reflect",
  {
    description: "Review recent memories to generate high-level insights",
  },
  async () => {
    return {
      content: [{ type: "text", text: "Reflecting on recent memories..." }],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Total Recall MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});

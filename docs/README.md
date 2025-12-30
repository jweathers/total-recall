# Total Recall: AI Memory Service & MCP Server

## 1. Executive Summary
Total Recall is a persistent memory service designed to function as a Model Context Protocol (MCP) server. It enables AI agents, such as OpenCode, to store, retrieve, and manage stateful information across sessions, effectively giving them long-term memory. This system leverages semantic search to provide relevant context based on the agent's current task.

## 2. Architecture Plan

### 2.1 High-Level Architecture
The system follows a modular architecture designed for local execution as an MCP server, communicating with host agents via standard input/output (stdio) or SSE.

```mermaid
graph TD
    Host[Host Agent (e.g., OpenCode)] <-->|MCP Protocol (JSON-RPC)| MCPServer[Total Recall MCP Server]
    MCPServer --> Router[Request Router]
    Router --> Tools[Tools: store, recall, forget]
    
    subgraph Core Logic
        Tools --> MemMgr[Memory Manager]
        MemMgr --> Embed[Embedding Engine]
        MemMgr --> Storage[Storage Layer]
    end
    
    subgraph Data Persistence
        Storage --> VectorDB[(Vector Database)]
        Storage --> MetadataDB[(Metadata / SQL DB)]
    end
```

### 2.2 Core Components
1.  **MCP Server Interface**: Handles protocol handshake, capabilities negotiation, and tool execution requests from the host agent.
2.  **Memory Manager**: The business logic layer that orchestrates the storage and retrieval of memories. It handles:
    - **Short-term buffer**: For immediate context.
    - **Long-term consolidation**: Moving critical info to permanent storage.
    - **Relevance ranking**: Scoring memories based on recency, importance, and semantic similarity.
3.  **Embedding Engine**: Converts text data into vector embeddings.
    - *Default*: Local models (e.g., Xenova/all-MiniLM-L6-v2 via Transformers.js) for zero-latency, private operation.
    - *Optional*: API-based (OpenAI text-embedding-3-small).
4.  **Storage Layer**:
    - **Vector Store**: Stores embeddings for semantic search (LanceDB or SQLite-vec).
    - **Document Store**: Stores the actual text content and metadata (JSON/SQLite).

### 2.3 Data Flow
1.  **Store Memory**: Agent sends `save_memory(content, tags)`. -> Text is embedded. -> Vector + Content saved to DB.
2.  **Recall Memory**: Agent sends `search_memory(query)`. -> Query embedded. -> Vector similarity search. -> Top-k results returned.

## 3. Technology Specifications

### 3.1 Tech Stack
- **Runtime**: Node.js (v20+) / TypeScript
- **Protocol**: Model Context Protocol (MCP) SDK
- **Database**: 
    - **LanceDB**: For embedding storage and vector search (embedded, fast, no external process required).
    - **SQLite**: For structured metadata and configuration (if needed outside LanceDB).
- **Embeddings**: `transformers.js` (running `all-MiniLM-L6-v2` locally).
- **Validation**: Zod for schema validation.

### 3.2 API / Tool Definitions
The MCP server will expose the following tools to the agent:

1.  `remember`:
    - **Description**: Save a new piece of information to long-term memory.
    - **Args**: `content` (string), `tags` (string[]), `importance` (1-5).
    
2.  `recall`:
    - **Description**: Search for relevant memories based on a query.
    - **Args**: `query` (string), `limit` (number), `filter_tags` (string[]).

3.  `forget`:
    - **Description**: Remove a specific memory entry.
    - **Args**: `memory_id` (string).

4.  `reflect`:
    - **Description**: (Advanced) Review recent memories to generate high-level insights or summary patterns.

## 4. Implementation Plan

### Phase 1: Foundation (Days 1-2)
- [x] Initialize TypeScript project structure.
- [x] Install `@modelcontextprotocol/sdk`.
- [x] Set up basic MCP server class (stdio transport).
- [x] Define Zod schemas for tools.

### Phase 2: Core Storage Engine (Days 3-4)
- [x] Set up LanceDB instance locally.
- [x] Implement `EmbeddingService` using Transformers.js.
- [x] create CRUD interface (`MemoryStore`) for saving and querying vectors.

### Phase 3: Tool Logic Implementation (Days 5-6)
- [ ] Implement `remember` handler: Embed text -> Save to DB.
- [ ] Implement `recall` handler: Embed query -> Search DB -> Return formatted strings.
- [ ] Implement `forget` handler.

### Phase 4: Integration & Optimization (Day 7)
- [ ] Add simple ranking algorithm (Recency + Relevance).
- [ ] Create an "OpenCode" integration test script.
- [ ] Documentation and example usage.

## 5. Usage Example

**Configuration:**
```json
{
  "mcpServers": {
    "total-recall": {
      "command": "node",
      "args": ["/path/to/total-recall/build/index.js"]
    }
  }
}
```

**Agent Interaction:**
> User: "What was the API key for the weather service I used last week?"
>
> Agent (Internal Thought): I need to check memory for "weather service API key".
>
> Agent Call: `call_tool("total-recall", "recall", { "query": "weather service API key" })`
>
> Total Recall: `[ { "content": "Weather API Key is abc-123", "date": "2023-10-15" } ]`
>
> Agent Response: "The API key you used was abc-123."

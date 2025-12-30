import { EmbeddingService } from "./services/EmbeddingService.js";
import { MemoryStore } from "./services/MemoryStore.js";

async function main() {
  console.log("Initializing EmbeddingService...");
  const embedder = EmbeddingService.getInstance();
  const vector = await embedder.embed("Test memory content");
  console.log("Vector generated, length:", vector.length);

  console.log("Initializing MemoryStore...");
  const store = MemoryStore.getInstance();
  
  console.log("Adding memory...");
  await store.addMemory({
    content: "The weather is nice today.",
    tags: ["weather", "test"],
    importance: 1,
    vector: await embedder.embed("The weather is nice today.")
  });

  await store.addMemory({
    content: "My secret API key is 12345.",
    tags: ["secret", "config"],
    importance: 5,
    vector: await embedder.embed("My secret API key is 12345.")
  });

  console.log("Searching for 'API key'...");
  const searchVector = await embedder.embed("What is my API key?");
  const results = await store.searchMemories(searchVector, 1);

  console.log("Search Results:");
  console.log(JSON.stringify(results, null, 2));

  if (results.length > 0 && results[0].content.includes("API key")) {
    console.log("SUCCESS: Found relevant memory.");
  } else {
    console.error("FAILURE: Did not find relevant memory.");
    process.exit(1);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});

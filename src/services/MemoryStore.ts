import * as lancedb from "@lancedb/lancedb";
import path from "path";
import crypto from "crypto";

export interface MemoryEntry {
  id: string;
  content: string;
  tags: string[];
  importance: number;
  createdAt: number;
  vector: number[];
}

export class MemoryStore {
  private db: lancedb.Connection | null = null;
  private table: lancedb.Table | null = null;
  private readonly dbPath = path.join(process.cwd(), ".data", "memory-db");
  private readonly tableName = "memories";

  private static instance: MemoryStore;

  private constructor() {}

  public static getInstance(): MemoryStore {
    if (!MemoryStore.instance) {
      MemoryStore.instance = new MemoryStore();
    }
    return MemoryStore.instance;
  }

  public async init() {
    if (this.db) return;

    this.db = await lancedb.connect(this.dbPath);

    const existingTables = await this.db.tableNames();
    
    if (existingTables.includes(this.tableName)) {
      this.table = await this.db.openTable(this.tableName);
    }
  }

  private async getTable(): Promise<lancedb.Table> {
    if (!this.db) await this.init();
    if (this.table) return this.table!;

    const existingTables = await this.db!.tableNames();
    if (existingTables.includes(this.tableName)) {
      this.table = await this.db!.openTable(this.tableName);
      return this.table;
    }
    
    throw new Error("Table not initialized. Add a memory first.");
  }

  public async addMemory(entry: Omit<MemoryEntry, "id" | "createdAt">) {
    if (!this.db) await this.init();

    const newMemory: MemoryEntry = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      ...entry,
    };

    if (!this.table) {
      const existingTables = await this.db!.tableNames();
      if (!existingTables.includes(this.tableName)) {
        this.table = await this.db!.createTable(this.tableName, [newMemory as unknown as Record<string, unknown>]);
        return newMemory;
      }
      this.table = await this.db!.openTable(this.tableName);
    }

    await this.table.add([newMemory as unknown as Record<string, unknown>]);
    return newMemory;
  }


  public async searchMemories(queryVector: number[], limit: number = 5, filterTags?: string[]): Promise<MemoryEntry[]> {
    const table = await this.getTable();
    
    const query = table.search(queryVector).limit(limit);

    if (filterTags && filterTags.length > 0) {
        
    }

    const results = await query.toArray();
    
    return results.map((r: any) => ({
      id: r.id,
      content: r.content,
      tags: r.tags,
      importance: r.importance,
      createdAt: r.createdAt,
      vector: r.vector,
    }));
  }
  
  public async deleteMemory(id: string) {
    const table = await this.getTable();
    await table.delete(`id = '${id}'`);
  }
}

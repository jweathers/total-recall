import { pipeline, FeatureExtractionPipeline } from "@xenova/transformers";

export class EmbeddingService {
  private static instance: EmbeddingService;
  private pipe: FeatureExtractionPipeline | null = null;
  private modelName = "Xenova/all-MiniLM-L6-v2";

  private constructor() {}

  public static getInstance(): EmbeddingService {
    if (!EmbeddingService.instance) {
      EmbeddingService.instance = new EmbeddingService();
    }
    return EmbeddingService.instance;
  }

  private async getPipeline(): Promise<FeatureExtractionPipeline> {
    if (!this.pipe) {
      this.pipe = await pipeline("feature-extraction", this.modelName);
    }
    return this.pipe;
  }

  public async embed(text: string): Promise<number[]> {
    const pipe = await this.getPipeline();
    const output = await pipe(text, { pooling: "mean", normalize: true });
    
    return Array.from(output.data);
  }
}

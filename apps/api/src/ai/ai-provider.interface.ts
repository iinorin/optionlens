export interface AiProvider {
  explain(analysis: unknown): Promise<string>;
}
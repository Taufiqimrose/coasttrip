import { gateway } from '@ai-sdk/gateway';
import type { LanguageModel } from 'ai';

export function getModel(modelId: string): LanguageModel {
  return gateway(modelId) as LanguageModel;
}

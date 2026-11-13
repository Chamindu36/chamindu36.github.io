// Order here is the order on the home page and in previous/next links.
import liveMigration from './live-migration.mjs';
import productDataService from './product-data-service.mjs';
import contentApi from './content-api.mjs';
import imageEngineCost from './image-engine-cost.mjs';
import aiCodeReview from './ai-code-review.mjs';
import llmSupportAgent from './llm-support-agent.mjs';
import trustAccounting from './trust-accounting.mjs';
import dataLake from './data-lake.mjs';

export const WORK = [
  liveMigration,
  productDataService,
  contentApi,
  imageEngineCost,
  llmSupportAgent,
  aiCodeReview,
  trustAccounting,
  dataLake,
];

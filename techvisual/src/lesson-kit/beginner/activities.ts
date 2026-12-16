// Eager index for Playwright and content tests only. The lesson UI imports
// one of these same guides on demand.
import type { Activity, CodeGuide } from './types';
import apiTesting from './guides/api-testing';
import ciPipelines from './guides/ci-pipelines';
import controlFlowFunctions from './guides/control-flow-functions';
import dockerImageVsContainer from './guides/docker-image-vs-container';
import kubernetesNodeFailure from './guides/kubernetes-node-failure';
import llmInferenceServing from './guides/llm-inference-serving';
import openAWebsite from './guides/open-a-website';
import rag from './guides/rag';
import sqlTablesJoins from './guides/sql-tables-joins';
import variablesTypesMemory from './guides/variables-types-memory';

export const ACTIVITIES: Readonly<Record<string, Activity>> = {
  'api-testing': apiTesting,
  'ci-pipelines': ciPipelines,
  'docker-image-vs-container': dockerImageVsContainer,
  'kubernetes-node-failure': kubernetesNodeFailure,
  'llm-inference-serving': llmInferenceServing,
  'open-a-website': openAWebsite,
  'rag': rag,
  'sql-tables-joins': sqlTablesJoins,
};

export const CODE_GUIDES: Readonly<Record<string, CodeGuide>> = {
  'control-flow-functions': controlFlowFunctions,
  'variables-types-memory': variablesTypesMemory,
};

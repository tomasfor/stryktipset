import { defineBackend } from '@aws-amplify/backend';
import { data } from './data/resource';
import { fetchMatchesFunctionHandler } from './functions/fetch-matches/resource';

const backend = defineBackend({
  data,
  fetchMatchesFunctionHandler,
});

backend.data.resources.tables.Match.grantWriteData(
  backend.fetchMatchesFunctionHandler.resources.lambda,
);

backend.fetchMatchesFunctionHandler.addEnvironment(
  'MATCH_TABLE_NAME',
  backend.data.resources.tables.Match.tableName,
);

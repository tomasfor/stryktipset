import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/api';

const outputModules = require.context('./', false, /^\.\/amplify_outputs\.json$/);
const outputPath = outputModules.keys()[0];

export const amplifyOutputs = outputPath ? outputModules(outputPath) : null;
export const isAmplifyConfigured = Boolean(amplifyOutputs?.data?.url);

if (isAmplifyConfigured) {
  Amplify.configure(amplifyOutputs);
}

export const apiClient = isAmplifyConfigured ? generateClient() : null;

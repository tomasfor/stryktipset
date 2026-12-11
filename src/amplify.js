import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/api';
import amplifyOutputsJson from './amplify_outputs.json';

export const amplifyOutputs = amplifyOutputsJson;
export const isAmplifyConfigured = Boolean(amplifyOutputs?.data?.url);

if (isAmplifyConfigured) {
  Amplify.configure(amplifyOutputs);
}

export const apiClient = isAmplifyConfigured ? generateClient() : null;
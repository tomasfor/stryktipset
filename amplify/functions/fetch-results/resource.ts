import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineFunction } from '@aws-amplify/backend';
import { DockerImage, Duration } from 'aws-cdk-lib';
import { Code, Function, Runtime } from 'aws-cdk-lib/aws-lambda';

const functionDir = path.dirname(fileURLToPath(import.meta.url));

export const fetchResultsFunctionHandler = defineFunction(
  (scope) =>
    new Function(scope, 'fetch-results', {
      handler: 'index.handler',
      runtime: Runtime.PYTHON_3_12,
      timeout: Duration.seconds(30),
      code: Code.fromAsset(functionDir, {
        bundling: {
          image: DockerImage.fromRegistry('dummy'),
          local: {
            tryBundle(outputDir: string) {
              for (const entry of fs.readdirSync(functionDir)) {
                fs.cpSync(
                  path.join(functionDir, entry),
                  path.join(outputDir, entry),
                  { recursive: true },
                );
              }
              return true;
            },
          },
        },
      }),
    }),
  {
    resourceGroupName: 'data',
  },
);

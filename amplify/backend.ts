import { defineBackend } from '@aws-amplify/backend';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as scheduler from 'aws-cdk-lib/aws-scheduler';
import { data } from './data/resource';
import { fetchMatchesFunctionHandler } from './functions/fetch-matches/resource';
import { fetchResultsFunctionHandler } from './functions/fetch-results/resource';

const backend = defineBackend({
  data,
  fetchMatchesFunctionHandler,
  fetchResultsFunctionHandler,
});

backend.data.resources.tables.Match.grantWriteData(
  backend.fetchMatchesFunctionHandler.resources.lambda,
);
backend.data.resources.tables.Match.grantReadWriteData(
  backend.fetchResultsFunctionHandler.resources.lambda,
);

backend.fetchMatchesFunctionHandler.addEnvironment(
  'MATCH_TABLE_NAME',
  backend.data.resources.tables.Match.tableName,
);
backend.fetchResultsFunctionHandler.addEnvironment(
  'MATCH_TABLE_NAME',
  backend.data.resources.tables.Match.tableName,
);

const scheduleStack = backend.createStack('fetch-matches-schedule');
const fetchMatchesLambda = backend.fetchMatchesFunctionHandler.resources.lambda;
const fetchResultsLambda = backend.fetchResultsFunctionHandler.resources.lambda;
const scheduleRole = new iam.Role(scheduleStack, 'FetchMatchesScheduleRole', {
  assumedBy: new iam.ServicePrincipal('scheduler.amazonaws.com'),
});

fetchMatchesLambda.grantInvoke(scheduleRole);
fetchResultsLambda.grantInvoke(scheduleRole);

new scheduler.CfnSchedule(scheduleStack, 'FetchMatchesWeekendSchedule', {
  scheduleExpression: 'cron(0/2 13-23 ? * SAT,SUN *)',
  scheduleExpressionTimezone: 'Europe/Stockholm',
  flexibleTimeWindow: { mode: 'OFF' },
  target: {
    arn: fetchMatchesLambda.functionArn,
    roleArn: scheduleRole.roleArn,
    input: JSON.stringify({}),
  },
});

new scheduler.CfnSchedule(scheduleStack, 'FetchMatchesWednesdaySchedule', {
  scheduleExpression: 'cron(0/15 6 ? * WED *)',
  scheduleExpressionTimezone: 'Europe/Stockholm',
  flexibleTimeWindow: { mode: 'OFF' },
  target: {
    arn: fetchMatchesLambda.functionArn,
    roleArn: scheduleRole.roleArn,
    input: JSON.stringify({}),
  },
});

new scheduler.CfnSchedule(scheduleStack, 'FetchResultsWeekendSchedule', {
  scheduleExpression: 'cron(0/2 13-23 ? * SAT,SUN *)',
  scheduleExpressionTimezone: 'Europe/Stockholm',
  flexibleTimeWindow: { mode: 'OFF' },
  target: {
    arn: fetchResultsLambda.functionArn,
    roleArn: scheduleRole.roleArn,
    input: JSON.stringify({}),
  },
});

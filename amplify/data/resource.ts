import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

const schema = a.schema({
  Match: a
    .model({
      home: a.string().required(),
      away: a.string().required(),
      datetime: a.datetime().required(),
      week: a.integer().required(),
      season: a.string().required(),
      roundId: a.integer().required(),
      scoreHome: a.string(),
      scoreAway: a.string(),
      status: a.string(),
      bets: a.hasMany('Bet', 'matchId'),
    })
    .authorization((allow) => [allow.publicApiKey()]),

  Bet: a
    .model({
      person: a.string().required(),
      choice: a.string().required(),
      matchId: a.id().required(),
      match: a.belongsTo('Match', 'matchId'),
    })
    .authorization((allow) => [allow.publicApiKey()]),

  CompletedTab: a
    .model({
      season: a.string().required(),
      week: a.integer().required(),
      person: a.string().required(),
      completed: a.boolean().required(),
    })
    .authorization((allow) => [allow.publicApiKey()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'apiKey',
  },
});

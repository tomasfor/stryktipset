/* eslint-disable */
// this is an auto generated file. This will be overwritten

export const onCreateMatch = /* GraphQL */ `
  subscription OnCreateMatch($filter: ModelSubscriptionMatchFilterInput) {
    onCreateMatch(filter: $filter) {
      id
      home
      away
      datetime
      week
      season
      roundId
      bets {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateMatch = /* GraphQL */ `
  subscription OnUpdateMatch($filter: ModelSubscriptionMatchFilterInput) {
    onUpdateMatch(filter: $filter) {
      id
      home
      away
      datetime
      week
      season
      roundId
      bets {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteMatch = /* GraphQL */ `
  subscription OnDeleteMatch($filter: ModelSubscriptionMatchFilterInput) {
    onDeleteMatch(filter: $filter) {
      id
      home
      away
      datetime
      week
      season
      roundId
      bets {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateBet = /* GraphQL */ `
  subscription OnCreateBet($filter: ModelSubscriptionBetFilterInput) {
    onCreateBet(filter: $filter) {
      id
      person
      choice
      matchId
      match {
        id
        home
        away
        datetime
        week
        season
        roundId
        createdAt
        updatedAt
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateBet = /* GraphQL */ `
  subscription OnUpdateBet($filter: ModelSubscriptionBetFilterInput) {
    onUpdateBet(filter: $filter) {
      id
      person
      choice
      matchId
      match {
        id
        home
        away
        datetime
        week
        season
        roundId
        createdAt
        updatedAt
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteBet = /* GraphQL */ `
  subscription OnDeleteBet($filter: ModelSubscriptionBetFilterInput) {
    onDeleteBet(filter: $filter) {
      id
      person
      choice
      matchId
      match {
        id
        home
        away
        datetime
        week
        season
        roundId
        createdAt
        updatedAt
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;

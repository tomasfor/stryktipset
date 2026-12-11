/* eslint-disable */
// this is an auto generated file. This will be overwritten

export const getMatch = /* GraphQL */ `
  query GetMatch($id: ID!) {
    getMatch(id: $id) {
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
export const listMatches = /* GraphQL */ `
  query ListMatches(
    $id: ID
    $filter: ModelMatchFilterInput
    $limit: Int
    $nextToken: String
    $sortDirection: ModelSortDirection
  ) {
    listMatches(
      id: $id
      filter: $filter
      limit: $limit
      nextToken: $nextToken
      sortDirection: $sortDirection
    ) {
      items {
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
      nextToken
      __typename
    }
  }
`;
export const getBet = /* GraphQL */ `
  query GetBet($id: ID!) {
    getBet(id: $id) {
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
export const listBets = /* GraphQL */ `
  query ListBets(
    $id: ID
    $filter: ModelBetFilterInput
    $limit: Int
    $nextToken: String
    $sortDirection: ModelSortDirection
  ) {
    listBets(
      id: $id
      filter: $filter
      limit: $limit
      nextToken: $nextToken
      sortDirection: $sortDirection
    ) {
      items {
        id
        person
        choice
        matchId
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const betsByMatchId = /* GraphQL */ `
  query BetsByMatchId(
    $matchId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelBetFilterInput
    $limit: Int
    $nextToken: String
  ) {
    betsByMatchId(
      matchId: $matchId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        person
        choice
        matchId
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;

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
    $filter: ModelMatchFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listMatches(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        home
        away
        datetime
        week
        season
        roundId
        scoreHome
        scoreAway
        status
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
        scoreHome
        scoreAway
        status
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
    $filter: ModelBetFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listBets(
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
export const listCompletedTabs = /* GraphQL */ `
  query ListCompletedTabs(
    $filter: ModelCompletedTabFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listCompletedTabs(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        season
        week
        person
        completed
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

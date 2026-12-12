/* eslint-disable */
// this is an auto generated file. This will be overwritten

export const createMatch = /* GraphQL */ `
  mutation CreateMatch(
    $input: CreateMatchInput!
    $condition: ModelMatchConditionInput
  ) {
    createMatch(input: $input, condition: $condition) {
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
export const updateMatch = /* GraphQL */ `
  mutation UpdateMatch(
    $input: UpdateMatchInput!
    $condition: ModelMatchConditionInput
  ) {
    updateMatch(input: $input, condition: $condition) {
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
export const deleteMatch = /* GraphQL */ `
  mutation DeleteMatch(
    $input: DeleteMatchInput!
    $condition: ModelMatchConditionInput
  ) {
    deleteMatch(input: $input, condition: $condition) {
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
export const createBet = /* GraphQL */ `
  mutation CreateBet(
    $input: CreateBetInput!
    $condition: ModelBetConditionInput
  ) {
    createBet(input: $input, condition: $condition) {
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
export const createCompletedTab = /* GraphQL */ `
  mutation CreateCompletedTab(
    $input: CreateCompletedTabInput!
    $condition: ModelCompletedTabConditionInput
  ) {
    createCompletedTab(input: $input, condition: $condition) {
      id
      season
      week
      person
      completed
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const updateBet = /* GraphQL */ `
  mutation UpdateBet(
    $input: UpdateBetInput!
    $condition: ModelBetConditionInput
  ) {
    updateBet(input: $input, condition: $condition) {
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
export const updateCompletedTab = /* GraphQL */ `
  mutation UpdateCompletedTab(
    $input: UpdateCompletedTabInput!
    $condition: ModelCompletedTabConditionInput
  ) {
    updateCompletedTab(input: $input, condition: $condition) {
      id
      season
      week
      person
      completed
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const deleteBet = /* GraphQL */ `
  mutation DeleteBet(
    $input: DeleteBetInput!
    $condition: ModelBetConditionInput
  ) {
    deleteBet(input: $input, condition: $condition) {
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

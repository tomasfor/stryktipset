/* tslint:disable */
/* eslint-disable */
//  This file was automatically generated and should not be edited.

export type CreateMatchInput = {
  id?: string | null,
  home: string,
  away: string,
  datetime: string,
  week: number,
  season: string,
  roundId: number,
};

export type ModelMatchConditionInput = {
  home?: ModelStringInput | null,
  away?: ModelStringInput | null,
  datetime?: ModelStringInput | null,
  week?: ModelIntInput | null,
  season?: ModelStringInput | null,
  roundId?: ModelIntInput | null,
  and?: Array< ModelMatchConditionInput | null > | null,
  or?: Array< ModelMatchConditionInput | null > | null,
  not?: ModelMatchConditionInput | null,
  createdAt?: ModelStringInput | null,
  updatedAt?: ModelStringInput | null,
};

export type ModelStringInput = {
  ne?: string | null,
  eq?: string | null,
  le?: string | null,
  lt?: string | null,
  ge?: string | null,
  gt?: string | null,
  contains?: string | null,
  notContains?: string | null,
  between?: Array< string | null > | null,
  beginsWith?: string | null,
  attributeExists?: boolean | null,
  attributeType?: ModelAttributeTypes | null,
  size?: ModelSizeInput | null,
};

export enum ModelAttributeTypes {
  binary = "binary",
  binarySet = "binarySet",
  bool = "bool",
  list = "list",
  map = "map",
  number = "number",
  numberSet = "numberSet",
  string = "string",
  stringSet = "stringSet",
  _null = "_null",
}


export type ModelSizeInput = {
  ne?: number | null,
  eq?: number | null,
  le?: number | null,
  lt?: number | null,
  ge?: number | null,
  gt?: number | null,
  between?: Array< number | null > | null,
};

export type ModelIntInput = {
  ne?: number | null,
  eq?: number | null,
  le?: number | null,
  lt?: number | null,
  ge?: number | null,
  gt?: number | null,
  between?: Array< number | null > | null,
  attributeExists?: boolean | null,
  attributeType?: ModelAttributeTypes | null,
};

export type Match = {
  __typename: "Match",
  id: string,
  home: string,
  away: string,
  datetime: string,
  week: number,
  season: string,
  roundId: number,
  bets?: ModelBetConnection | null,
  createdAt: string,
  updatedAt: string,
};

export type ModelBetConnection = {
  __typename: "ModelBetConnection",
  items:  Array<Bet | null >,
  nextToken?: string | null,
};

export type Bet = {
  __typename: "Bet",
  id: string,
  person: string,
  choice: string,
  matchId: string,
  match?: Match | null,
  createdAt: string,
  updatedAt: string,
};

export type UpdateMatchInput = {
  id: string,
  home?: string | null,
  away?: string | null,
  datetime?: string | null,
  week?: number | null,
  season?: string | null,
  roundId?: number | null,
};

export type DeleteMatchInput = {
  id: string,
};

export type CreateBetInput = {
  id?: string | null,
  person: string,
  choice: string,
  matchId: string,
};

export type ModelBetConditionInput = {
  person?: ModelStringInput | null,
  choice?: ModelStringInput | null,
  matchId?: ModelIDInput | null,
  and?: Array< ModelBetConditionInput | null > | null,
  or?: Array< ModelBetConditionInput | null > | null,
  not?: ModelBetConditionInput | null,
  createdAt?: ModelStringInput | null,
  updatedAt?: ModelStringInput | null,
};

export type ModelIDInput = {
  ne?: string | null,
  eq?: string | null,
  le?: string | null,
  lt?: string | null,
  ge?: string | null,
  gt?: string | null,
  contains?: string | null,
  notContains?: string | null,
  between?: Array< string | null > | null,
  beginsWith?: string | null,
  attributeExists?: boolean | null,
  attributeType?: ModelAttributeTypes | null,
  size?: ModelSizeInput | null,
};

export type UpdateBetInput = {
  id: string,
  person?: string | null,
  choice?: string | null,
  matchId?: string | null,
};

export type DeleteBetInput = {
  id: string,
};

export type ModelMatchFilterInput = {
  id?: ModelIDInput | null,
  home?: ModelStringInput | null,
  away?: ModelStringInput | null,
  datetime?: ModelStringInput | null,
  week?: ModelIntInput | null,
  season?: ModelStringInput | null,
  roundId?: ModelIntInput | null,
  createdAt?: ModelStringInput | null,
  updatedAt?: ModelStringInput | null,
  and?: Array< ModelMatchFilterInput | null > | null,
  or?: Array< ModelMatchFilterInput | null > | null,
  not?: ModelMatchFilterInput | null,
};

export enum ModelSortDirection {
  ASC = "ASC",
  DESC = "DESC",
}


export type ModelMatchConnection = {
  __typename: "ModelMatchConnection",
  items:  Array<Match | null >,
  nextToken?: string | null,
};

export type ModelBetFilterInput = {
  id?: ModelIDInput | null,
  person?: ModelStringInput | null,
  choice?: ModelStringInput | null,
  matchId?: ModelIDInput | null,
  createdAt?: ModelStringInput | null,
  updatedAt?: ModelStringInput | null,
  and?: Array< ModelBetFilterInput | null > | null,
  or?: Array< ModelBetFilterInput | null > | null,
  not?: ModelBetFilterInput | null,
};

export type ModelSubscriptionMatchFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  home?: ModelSubscriptionStringInput | null,
  away?: ModelSubscriptionStringInput | null,
  datetime?: ModelSubscriptionStringInput | null,
  week?: ModelSubscriptionIntInput | null,
  season?: ModelSubscriptionStringInput | null,
  roundId?: ModelSubscriptionIntInput | null,
  createdAt?: ModelSubscriptionStringInput | null,
  updatedAt?: ModelSubscriptionStringInput | null,
  and?: Array< ModelSubscriptionMatchFilterInput | null > | null,
  or?: Array< ModelSubscriptionMatchFilterInput | null > | null,
};

export type ModelSubscriptionIDInput = {
  ne?: string | null,
  eq?: string | null,
  le?: string | null,
  lt?: string | null,
  ge?: string | null,
  gt?: string | null,
  contains?: string | null,
  notContains?: string | null,
  between?: Array< string | null > | null,
  beginsWith?: string | null,
  in?: Array< string | null > | null,
  notIn?: Array< string | null > | null,
};

export type ModelSubscriptionStringInput = {
  ne?: string | null,
  eq?: string | null,
  le?: string | null,
  lt?: string | null,
  ge?: string | null,
  gt?: string | null,
  contains?: string | null,
  notContains?: string | null,
  between?: Array< string | null > | null,
  beginsWith?: string | null,
  in?: Array< string | null > | null,
  notIn?: Array< string | null > | null,
};

export type ModelSubscriptionIntInput = {
  ne?: number | null,
  eq?: number | null,
  le?: number | null,
  lt?: number | null,
  ge?: number | null,
  gt?: number | null,
  between?: Array< number | null > | null,
  in?: Array< number | null > | null,
  notIn?: Array< number | null > | null,
};

export type ModelSubscriptionBetFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  person?: ModelSubscriptionStringInput | null,
  choice?: ModelSubscriptionStringInput | null,
  matchId?: ModelSubscriptionIDInput | null,
  createdAt?: ModelSubscriptionStringInput | null,
  updatedAt?: ModelSubscriptionStringInput | null,
  and?: Array< ModelSubscriptionBetFilterInput | null > | null,
  or?: Array< ModelSubscriptionBetFilterInput | null > | null,
};

export type CreateMatchMutationVariables = {
  input: CreateMatchInput,
  condition?: ModelMatchConditionInput | null,
};

export type CreateMatchMutation = {
  createMatch?:  {
    __typename: "Match",
    id: string,
    home: string,
    away: string,
    datetime: string,
    week: number,
    season: string,
    roundId: number,
    bets?:  {
      __typename: "ModelBetConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type UpdateMatchMutationVariables = {
  input: UpdateMatchInput,
  condition?: ModelMatchConditionInput | null,
};

export type UpdateMatchMutation = {
  updateMatch?:  {
    __typename: "Match",
    id: string,
    home: string,
    away: string,
    datetime: string,
    week: number,
    season: string,
    roundId: number,
    bets?:  {
      __typename: "ModelBetConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type DeleteMatchMutationVariables = {
  input: DeleteMatchInput,
  condition?: ModelMatchConditionInput | null,
};

export type DeleteMatchMutation = {
  deleteMatch?:  {
    __typename: "Match",
    id: string,
    home: string,
    away: string,
    datetime: string,
    week: number,
    season: string,
    roundId: number,
    bets?:  {
      __typename: "ModelBetConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type CreateBetMutationVariables = {
  input: CreateBetInput,
  condition?: ModelBetConditionInput | null,
};

export type CreateBetMutation = {
  createBet?:  {
    __typename: "Bet",
    id: string,
    person: string,
    choice: string,
    matchId: string,
    match?:  {
      __typename: "Match",
      id: string,
      home: string,
      away: string,
      datetime: string,
      week: number,
      season: string,
      roundId: number,
      createdAt: string,
      updatedAt: string,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type UpdateBetMutationVariables = {
  input: UpdateBetInput,
  condition?: ModelBetConditionInput | null,
};

export type UpdateBetMutation = {
  updateBet?:  {
    __typename: "Bet",
    id: string,
    person: string,
    choice: string,
    matchId: string,
    match?:  {
      __typename: "Match",
      id: string,
      home: string,
      away: string,
      datetime: string,
      week: number,
      season: string,
      roundId: number,
      createdAt: string,
      updatedAt: string,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type DeleteBetMutationVariables = {
  input: DeleteBetInput,
  condition?: ModelBetConditionInput | null,
};

export type DeleteBetMutation = {
  deleteBet?:  {
    __typename: "Bet",
    id: string,
    person: string,
    choice: string,
    matchId: string,
    match?:  {
      __typename: "Match",
      id: string,
      home: string,
      away: string,
      datetime: string,
      week: number,
      season: string,
      roundId: number,
      createdAt: string,
      updatedAt: string,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type GetMatchQueryVariables = {
  id: string,
};

export type GetMatchQuery = {
  getMatch?:  {
    __typename: "Match",
    id: string,
    home: string,
    away: string,
    datetime: string,
    week: number,
    season: string,
    roundId: number,
    bets?:  {
      __typename: "ModelBetConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type ListMatchesQueryVariables = {
  id?: string | null,
  filter?: ModelMatchFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
  sortDirection?: ModelSortDirection | null,
};

export type ListMatchesQuery = {
  listMatches?:  {
    __typename: "ModelMatchConnection",
    items:  Array< {
      __typename: "Match",
      id: string,
      home: string,
      away: string,
      datetime: string,
      week: number,
      season: string,
      roundId: number,
      createdAt: string,
      updatedAt: string,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetBetQueryVariables = {
  id: string,
};

export type GetBetQuery = {
  getBet?:  {
    __typename: "Bet",
    id: string,
    person: string,
    choice: string,
    matchId: string,
    match?:  {
      __typename: "Match",
      id: string,
      home: string,
      away: string,
      datetime: string,
      week: number,
      season: string,
      roundId: number,
      createdAt: string,
      updatedAt: string,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type ListBetsQueryVariables = {
  id?: string | null,
  filter?: ModelBetFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
  sortDirection?: ModelSortDirection | null,
};

export type ListBetsQuery = {
  listBets?:  {
    __typename: "ModelBetConnection",
    items:  Array< {
      __typename: "Bet",
      id: string,
      person: string,
      choice: string,
      matchId: string,
      createdAt: string,
      updatedAt: string,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type BetsByMatchIdQueryVariables = {
  matchId: string,
  sortDirection?: ModelSortDirection | null,
  filter?: ModelBetFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type BetsByMatchIdQuery = {
  betsByMatchId?:  {
    __typename: "ModelBetConnection",
    items:  Array< {
      __typename: "Bet",
      id: string,
      person: string,
      choice: string,
      matchId: string,
      createdAt: string,
      updatedAt: string,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type OnCreateMatchSubscriptionVariables = {
  filter?: ModelSubscriptionMatchFilterInput | null,
};

export type OnCreateMatchSubscription = {
  onCreateMatch?:  {
    __typename: "Match",
    id: string,
    home: string,
    away: string,
    datetime: string,
    week: number,
    season: string,
    roundId: number,
    bets?:  {
      __typename: "ModelBetConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnUpdateMatchSubscriptionVariables = {
  filter?: ModelSubscriptionMatchFilterInput | null,
};

export type OnUpdateMatchSubscription = {
  onUpdateMatch?:  {
    __typename: "Match",
    id: string,
    home: string,
    away: string,
    datetime: string,
    week: number,
    season: string,
    roundId: number,
    bets?:  {
      __typename: "ModelBetConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnDeleteMatchSubscriptionVariables = {
  filter?: ModelSubscriptionMatchFilterInput | null,
};

export type OnDeleteMatchSubscription = {
  onDeleteMatch?:  {
    __typename: "Match",
    id: string,
    home: string,
    away: string,
    datetime: string,
    week: number,
    season: string,
    roundId: number,
    bets?:  {
      __typename: "ModelBetConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnCreateBetSubscriptionVariables = {
  filter?: ModelSubscriptionBetFilterInput | null,
};

export type OnCreateBetSubscription = {
  onCreateBet?:  {
    __typename: "Bet",
    id: string,
    person: string,
    choice: string,
    matchId: string,
    match?:  {
      __typename: "Match",
      id: string,
      home: string,
      away: string,
      datetime: string,
      week: number,
      season: string,
      roundId: number,
      createdAt: string,
      updatedAt: string,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnUpdateBetSubscriptionVariables = {
  filter?: ModelSubscriptionBetFilterInput | null,
};

export type OnUpdateBetSubscription = {
  onUpdateBet?:  {
    __typename: "Bet",
    id: string,
    person: string,
    choice: string,
    matchId: string,
    match?:  {
      __typename: "Match",
      id: string,
      home: string,
      away: string,
      datetime: string,
      week: number,
      season: string,
      roundId: number,
      createdAt: string,
      updatedAt: string,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnDeleteBetSubscriptionVariables = {
  filter?: ModelSubscriptionBetFilterInput | null,
};

export type OnDeleteBetSubscription = {
  onDeleteBet?:  {
    __typename: "Bet",
    id: string,
    person: string,
    choice: string,
    matchId: string,
    match?:  {
      __typename: "Match",
      id: string,
      home: string,
      away: string,
      datetime: string,
      week: number,
      season: string,
      roundId: number,
      createdAt: string,
      updatedAt: string,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

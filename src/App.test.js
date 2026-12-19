import { render, screen } from '@testing-library/react';
import App, {
  calculateCost,
  canMarkActiveBetTabDone,
  getCompletedTabId,
  getGemensamChoiceIndicators,
  getBetCopyText,
  getLatestWeek,
  getMatchResultChoice,
  getWeekKey,
  getPersonalBetChoiceStyle,
  getResultSummary,
  isCorrectBet,
  isCorrectGemensamBet,
  isCorrectMatchBet,
  isCorrectPersonalBet,
  isActiveBetTabDone,
  shouldShowUpdatedAt,
} from './App';

jest.mock('./amplify', () => ({
  apiClient: {
    graphql: () => new Promise(() => {}),
  },
}));

test('renders the Stryktipset heading', () => {
  render(<App />);
  expect(screen.getByText(/Stryktipset/i)).toBeInTheDocument();
});

test('calculates cost from distinct selections per match', () => {
  const matches = [{ id: 'match-1' }];
  const bets = {
    'match-1': { 0: '1', 1: '1', 2: 'X' },
  };

  expect(calculateCost(matches, bets)).toBe(2);
});

test('ignores missing and cleared selections', () => {
  const matches = [{ id: 'match-1' }];
  const bets = {
    'match-1': { 0: null, 1: undefined, 2: '1', 3: '0' },
  };

  expect(calculateCost(matches, bets)).toBe(1);
});

test('uses a stable week key and done state', () => {
  expect(getWeekKey({ season: '2026/27', week: 50 })).toBe('2026/27-W50');
  expect(
    getCompletedTabId({ season: '2026/27', week: 50 }, 'Gemensam')
  ).toBe('2026/27-W50-Gemensam');
  expect(
    isActiveBetTabDone(
      { '2026/27-W50': { Tomas: true } },
      { season: '2026/27', week: 50 },
      'Tomas'
    )
  ).toBe(true);
  expect(
    isActiveBetTabDone(
      { '2026/27-W50': { Tomas: true } },
      { season: '2026/27', week: 50 },
      'Guy'
    )
  ).toBe(false);
});

test('requires Gemensam to have a 192 kr cost', () => {
  expect(canMarkActiveBetTabDone('Gemensam', 192)).toBe(true);
  expect(canMarkActiveBetTabDone('Gemensam', 96)).toBe(false);
  expect(canMarkActiveBetTabDone('Tomas', 96)).toBe(true);
});

test('selects the latest available season and week', () => {
  expect(getLatestWeek([
    { season: '2025/26', week: 52 },
    { season: '2026/27', week: 50 },
    { season: '2026/27', week: 51 },
  ])).toEqual({ season: '2026/27', week: 51 });
  expect(getLatestWeek([])).toBeNull();
});

test('formats the active bet for copying', () => {
  const matches = [
    { id: 'match-1', roundId: 0 },
    { id: 'match-2', roundId: 1 },
  ];
  const bets = {
    'match-1': { 0: '1', 1: 'X', 2: 'X', 3: '2' },
    'match-2': { 0: '2', 1: '1', 2: '1', 4: '2' },
  };
  const week = { season: '2026/27', week: 50 };

  expect(getBetCopyText(matches, bets, week, 'Tomas')).toBe(
    'Min rad:\nx1'
  );
  expect(getBetCopyText(matches, bets, week, 'Gemensam')).toBe(
    'Vår rad:\n1x\n-'
  );
});

test('groups 13 copied match choices into stryktipset rows', () => {
  const matches = Array.from({ length: 13 }, (_, index) => ({
    id: `match-${index + 1}`,
    roundId: index,
  }));
  const bets = Object.fromEntries(
    matches.map((match, index) => [
      match.id,
      index % 2 === 0
        ? { 1: '1', 2: 'X', 3: '1', 4: '2' }
        : { 1: 'X', 2: '1', 3: 'X' },
    ])
  );

  expect(getBetCopyText(matches, bets, null, 'Tomas')).toBe(
    'Min rad:\n1x1 x1x 1x1 x1x1'
  );
  expect(getBetCopyText(matches, bets, null, 'Gemensam')).toBe(
    'Vår rad:\n12\n1\n12\n\n1\n12\n1\n\n12\n1\n12\n\n1\n12\n1\n12'
  );
});

test('identifies Tomas and Guy choices for Gemensam indicators', () => {
  const match = { id: 'match-1' };
  const bets = {
    'match-1': { 0: 'X', 1: 'X' },
  };

  expect(getGemensamChoiceIndicators(match, bets, 'X')).toEqual({
    tomas: true,
    guy: true,
  });
  expect(getGemensamChoiceIndicators(match, bets, '1')).toEqual({
    tomas: false,
    guy: false,
  });

  bets['match-1'] = { 0: 'X', 1: '1' };
  expect(getGemensamChoiceIndicators(match, bets, 'X')).toEqual({
    tomas: false,
    guy: true,
  });
  expect(getGemensamChoiceIndicators(match, bets, '1')).toEqual({
    tomas: true,
    guy: false,
  });
});

test('excludes red selections from the cost calculation', () => {
  const matches = [{ id: 'match-1' }];
  const bets = {
    'match-1': { 0: '1', 1: 'X', 2: '1', 3: '2' },
  };

  expect(calculateCost(matches, bets)).toBe(2);
});

test('determines the result choice from match scores', () => {
  expect(getMatchResultChoice({ scoreHome: '2', scoreAway: '1' })).toBe('1');
  expect(getMatchResultChoice({ scoreHome: '1', scoreAway: '1' })).toBe('X');
  expect(getMatchResultChoice({ scoreHome: '0', scoreAway: '2' })).toBe('2');
  expect(getMatchResultChoice({ scoreHome: null, scoreAway: '2' })).toBeNull();
});

test('shows update timestamps only for started, unfinished matches', () => {
  const updatedAt = '2026-12-13T15:22:00Z';
  const now = new Date('2026-12-13T15:30:00Z');

  expect(
    shouldShowUpdatedAt(
      {
        status: 'Pågår',
        datetime: '2026-12-13T15:00:00Z',
        updatedAt,
      },
      now
    )
  ).toBe(true);
  expect(
    shouldShowUpdatedAt(
      {
        status: 'Slut',
        datetime: '2026-12-13T15:00:00Z',
        updatedAt,
      },
      now
    )
  ).toBe(false);
  expect(
    shouldShowUpdatedAt(
      {
        status: 'Inställd',
        datetime: '2026-12-13T15:00:00Z',
        updatedAt,
      },
      now
    )
  ).toBe(false);
  expect(
    shouldShowUpdatedAt(
      {
        status: 'Ej startad',
        datetime: '2026-12-13T15:00:00Z',
        updatedAt,
      },
      now
    )
  ).toBe(false);
  expect(
    shouldShowUpdatedAt(
      {
        status: null,
        datetime: '2026-12-13T16:00:00Z',
        updatedAt,
      },
      now
    )
  ).toBe(false);
  expect(shouldShowUpdatedAt({ status: 'Pågår' }, now)).toBe(false);
});

test('marks a bet correct only when it matches the result', () => {
  const match = { id: 'match-1', scoreHome: '3', scoreAway: '1' };
  const bets = { 'match-1': { 0: 'X', 1: '1' } };

  expect(isCorrectBet(match, bets, 'Tomas')).toBe(true);
  expect(isCorrectBet(match, bets, 'Guy')).toBe(false);
});

test('marks a selected personal bet red when it does not match the result', () => {
  const match = { id: 'match-1', scoreHome: '1', scoreAway: '0' };
  const bets = { 'match-1': { 1: '2' } };

  expect(
    getPersonalBetChoiceStyle(match, bets, 'Tomas', '2')
  ).toEqual({
    backgroundColor: '#b91c1c',
    color: 'white',
  });
});

test('marks a selected personal bet green when it matches the result', () => {
  const match = { id: 'match-1', scoreHome: '1', scoreAway: '0' };
  const bets = { 'match-1': { 1: '1' } };

  expect(
    getPersonalBetChoiceStyle(match, bets, 'Tomas', '1')
  ).toEqual({
    backgroundColor: 'var(--green)',
    color: 'white',
  });
});

test('marks a match correct when either Tomas or Guy has the result', () => {
  const match = { id: 'match-1', scoreHome: '2', scoreAway: '1' };
  const bets = { 'match-1': { 0: '2', 1: '1' } };

  expect(isCorrectPersonalBet(match, bets)).toBe(true);
});

test('uses the Gemensam activation truth table', () => {
  const match = { id: 'match-1', scoreHome: '2', scoreAway: '1' };
  const cases = [
    [{ 0: '1', 1: '1', 2: '0' }, true],
    [{ 0: '0', 1: '1', 2: '0' }, true],
    [{ 0: '1', 1: '0', 2: '0' }, true],
    [{ 0: '0', 1: '0', 2: '0' }, false],
    [{ 0: '1', 1: '1', 2: '1' }, false],
    [{ 0: '0', 1: '1', 2: '1' }, false],
    [{ 0: '1', 1: '0', 2: '1' }, false],
    [{ 0: '0', 1: '0', 2: '1' }, true],
  ];

  cases.forEach(([matchBets, expected]) => {
    expect(isCorrectGemensamBet(match, { 'match-1': matchBets })).toBe(expected);
    expect(isCorrectMatchBet(match, { 'match-1': matchBets })).toBe(expected);
  });
});

test('marks Gemensam correct when a person or the common bet matches the result', () => {
  const match = { id: 'match-1', scoreHome: '2', scoreAway: '1' };

  expect(
    isCorrectBet(match, { 'match-1': { 0: '1', 1: 'X' } }, 'Gemensam')
  ).toBe(true);
  expect(
    isCorrectBet(match, { 'match-1': { 0: 'X', 1: '2', 2: '1' } }, 'Gemensam')
  ).toBe(true);
});

test('does not mark a red Gemensam choice correct', () => {
  const match = { id: 'match-1', scoreHome: '2', scoreAway: '1' };
  const bets = {
    'match-1': { 0: '1', 1: 'X', 2: '1' },
  };

  expect(isCorrectBet(match, bets, 'Gemensam')).toBe(false);
});

test('summarizes correct bets for matches with results', () => {
  const matches = [
    { id: 'match-1', scoreHome: '2', scoreAway: '1' },
    { id: 'match-2', scoreHome: '1', scoreAway: '1' },
    { id: 'match-3', scoreHome: null, scoreAway: null },
  ];
  const bets = {
    'match-1': { 1: '1' },
    'match-2': { 1: '2' },
  };

  expect(getResultSummary(matches, bets, 'Tomas')).toEqual({
    correct: 1,
    total: 2,
  });
});

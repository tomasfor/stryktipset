import { render, screen } from '@testing-library/react';
import App, {
  calculateCost,
  getMatchResultChoice,
  getResultSummary,
  isCorrectBet,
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
  const matches = [{ id: 'match-1' }, { id: 'match-2' }];
  const bets = {
    'match-1': { 0: '1', 1: '1', 2: '1' },
    'match-2': { 0: 'X', 1: '2', 2: '2' },
  };

  expect(calculateCost(matches, bets)).toBe(2);
});

test('ignores missing and cleared selections', () => {
  const matches = [{ id: 'match-1' }];
  const bets = {
    'match-1': { 0: null, 1: undefined, 2: '1' },
  };

  expect(calculateCost(matches, bets)).toBe(1);
});

test('determines the result choice from match scores', () => {
  expect(getMatchResultChoice({ scoreHome: '2', scoreAway: '1' })).toBe('1');
  expect(getMatchResultChoice({ scoreHome: '1', scoreAway: '1' })).toBe('X');
  expect(getMatchResultChoice({ scoreHome: '0', scoreAway: '2' })).toBe('2');
  expect(getMatchResultChoice({ scoreHome: null, scoreAway: '2' })).toBeNull();
});

test('marks a bet correct only when it matches the result', () => {
  const match = { id: 'match-1', scoreHome: '3', scoreAway: '1' };
  const bets = { 'match-1': { 0: 'X', 1: '1' } };

  expect(isCorrectBet(match, bets, 'Tomas')).toBe(true);
  expect(isCorrectBet(match, bets, 'Guy')).toBe(false);
});

test('marks Gemensam correct when any bet matches the result', () => {
  const match = { id: 'match-1', scoreHome: '2', scoreAway: '1' };
  const bets = { 'match-1': { 0: '1', 1: 'X', 2: '2' } };

  expect(isCorrectBet(match, bets, 'Gemensam')).toBe(true);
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

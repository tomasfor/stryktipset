import { render, screen } from '@testing-library/react';
import App, { calculateCost } from './App';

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

import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./amplify', () => ({
  apiClient: {
    graphql: () => new Promise(() => {}),
  },
}));

test('renders the Stryktipset heading', () => {
  render(<App />);
  expect(screen.getByText(/Stryktipset/i)).toBeInTheDocument();
});

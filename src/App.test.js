import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the image editor', () => {
  render(<App />);
  expect(screen.getByText(/Open/)).toBeInTheDocument();
  expect(screen.getByText(/Effects/)).toBeInTheDocument();
});

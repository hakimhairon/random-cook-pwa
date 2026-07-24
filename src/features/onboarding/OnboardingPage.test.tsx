import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { OnboardingPage } from './OnboardingPage';

function renderPage() {
  return render(
    <MemoryRouter>
      <OnboardingPage />
    </MemoryRouter>,
  );
}

describe('OnboardingPage (render smoke)', () => {
  it('renders the welcome heading and starter dishes without crashing', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Simple Nasi Goreng')).toBeInTheDocument();
    expect(screen.getByText('Choose starter dishes')).toBeInTheDocument();
  });

  it('disables the starter button until at least two dishes are selected', () => {
    renderPage();
    const starterButton = screen.getByRole('button', { name: /selected/i });
    expect(starterButton).toBeDisabled();
  });
});

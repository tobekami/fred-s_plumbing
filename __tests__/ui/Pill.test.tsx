import { render, screen } from '@testing-library/react';
import Pill from '@/components/ui/Pill';

describe('Pill Component', () => {
  it('renders children correctly', () => {
    render(<Pill href="/test">Test Pill</Pill>);
    expect(screen.getByText('Test Pill')).toBeInTheDocument();
  });

  it('renders correct href attribute', () => {
    render(<Pill href="/test-href">Test Href</Pill>);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/test-href');
  });

  it('applies dark variant classes when specified', () => {
    render(<Pill href="/test-dark" variant="dark">Dark Pill</Pill>);
    const link = screen.getByRole('link');
    // We expect the 'bg-navy' class which is part of the dark variant
    expect(link.className).toContain('bg-navy');
  });
});

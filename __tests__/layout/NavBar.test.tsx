import { render, screen } from '@testing-library/react';
import NavBar from '@/components/layout/NavBar';

// Mock Pill component to simplify NavBar testing
jest.mock('@/components/ui/Pill', () => {
  return function MockPill({ children, href }: { children: React.ReactNode, href: string }) {
    return <a data-testid="pill" href={href}>{children}</a>;
  };
});

describe('NavBar Component', () => {
  it('renders navigation links', () => {
    render(<NavBar />);
    const pills = screen.getAllByTestId('pill');
    
    // There should be 4 section links ('services', 'reviews', 'gallery', 'contact')
    expect(pills).toHaveLength(4);
    
    expect(screen.getByText('Services')).toBeInTheDocument();
    expect(screen.getByText('Reviews')).toBeInTheDocument();
    expect(screen.getByText('Gallery')).toBeInTheDocument();
    expect(screen.getByText('Contact')).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import ContactPage, { generateMetadata } from '../page';

jest.mock('next/script', () => ({ __esModule: true, default: () => null }));

describe('Contact page', () => {
  it('renders the heading and form', () => {
    render(<ContactPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Contact' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send' })).toBeInTheDocument();
  });

  it('sets a canonical URL', async () => {
    const meta = await generateMetadata();
    expect(meta.alternates?.canonical).toMatch(/\/contact$/);
  });
});

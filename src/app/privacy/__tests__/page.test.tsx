import { render, screen } from '@testing-library/react';
import PrivacyPage from '../page';

describe('Privacy page', () => {
  it('discloses contact form data collection', () => {
    render(<PrivacyPage />);
    expect(screen.getByRole('heading', { name: 'Contact Form Submissions' })).toBeInTheDocument();
    expect(screen.getByText(/only when you choose to submit the contact form/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Cloudflare Privacy Policy/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Resend Privacy Policy/ })).toBeInTheDocument();
  });
});

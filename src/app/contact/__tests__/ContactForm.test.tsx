import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ContactForm from '../ContactForm';

jest.mock('next/script', () => ({ __esModule: true, default: () => null }));

function fillAndSubmit() {
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ann' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ann@example.com' } });
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hello' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
}

describe('ContactForm', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it('renders labelled fields, the Turnstile container and a submit button', () => {
    const { container } = render(<ContactForm />);
    expect(screen.getByLabelText('Name')).toBeRequired();
    expect(screen.getByLabelText('Email')).toBeRequired();
    expect(screen.getByLabelText('Message')).toBeRequired();
    expect(container.querySelector('.cf-turnstile')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled();
  });

  it('posts JSON and shows a confirmation on success', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: true });
    render(<ContactForm />);
    fillAndSubmit();

    expect(await screen.findByRole('status')).toHaveTextContent(/message was sent/i);
    const [, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toMatchObject({
      name: 'Ann',
      email: 'ann@example.com',
      message: 'Hello',
      website: '',
    });
  });

  it('shows an error when the server rejects the request', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: false, status: 403 });
    render(<ContactForm />);
    fillAndSubmit();

    expect(await screen.findByRole('alert')).toHaveTextContent(/something went wrong/i);
    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled();
  });

  it('shows an error when the network fails', async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error('offline'));
    render(<ContactForm />);
    fillAndSubmit();
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
  });
});

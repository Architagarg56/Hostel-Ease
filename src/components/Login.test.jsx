import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Login from './Login.jsx';
import { api } from '../services/api.js';

vi.mock('../services/api.js', () => ({ api: { login: vi.fn(), register: vi.fn() } }));

describe('Login', () => {
  beforeEach(() => vi.clearAllMocks());
  it('shows database-backed sign-in and sign-up forms', () => {
    render(<Login onLogin={vi.fn()} />);
    expect(screen.getByRole('heading', { name: /sign in to your workspace/i })).toBeInTheDocument();
    expect(screen.getByText(/mongodb-backed authentication/i)).toBeInTheDocument();
  });
  it('validates an invalid email before calling the API', async () => {
    const user = userEvent.setup();
    render(<Login onLogin={vi.fn()} />);
    await user.type(screen.getByPlaceholderText('you@example.com'), 'not-an-email');
    await user.type(screen.getByPlaceholderText('At least 8 characters'), 'Password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Enter a valid email address.');
    expect(api.login).not.toHaveBeenCalled();
  });
  it('submits credentials to the backend and passes the returned session to auth context', async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn();
    const session = { token: 'jwt-token', user: { id: '1', name: 'Demo Student', email: 'student@example.com', role: 'student' } };
    api.login.mockResolvedValue(session);
    render(<Login onLogin={onLogin} />);
    await user.type(screen.getByPlaceholderText('you@example.com'), 'student@example.com');
    await user.type(screen.getByPlaceholderText('At least 8 characters'), 'Password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText(/mongodb-backed authentication/i)).toBeInTheDocument();
    expect(api.login).toHaveBeenCalledWith({ email: 'student@example.com', password: 'Password123' });
    expect(onLogin).toHaveBeenCalledWith(session);
  });
});

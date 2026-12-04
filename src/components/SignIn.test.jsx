import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SignIn } from './SignIn';

afterEach(cleanup);

describe('sign in', () => {
  it('passes the typed details on and explains a failure', async () => {
    const onSignIn = vi.fn().mockRejectedValue(new Error('no'));
    const user = userEvent.setup();
    render(<SignIn onSignIn={onSignIn} />);
    await user.type(screen.getByLabelText('Email'), 'owner@example.com');
    await user.type(screen.getByLabelText('Password'), 'test-only-value');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(onSignIn).toHaveBeenCalledWith('owner@example.com', 'test-only-value');
    expect((await screen.findByRole('alert')).textContent).toMatch(/sign-in failed/i);
  });
});

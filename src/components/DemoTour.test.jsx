import React from 'react';
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DemoTour } from './DemoTour';

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('demo tour', () => {
  it('steps through once and stays closed afterwards', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<DemoTour />);
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Finish' }));
    unmount();
    render(<DemoTour />);
    expect(screen.queryByText(/step 1 of/i)).toBeNull();
  });
});

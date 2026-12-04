import React from 'react';
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { serviceState, addSample, isDoorOpen, HISTORY_LENGTH } from './lib/garage';

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('garage rules', () => {
  const today = new Date('2026-12-04T00:00:00Z');
  it('rates service tasks by distance and date', () => {
    expect(serviceState({ dueKm: 45000, dueDate: '2027-06-01' }, 45001, today)).toBe('overdue');
    expect(serviceState({ dueKm: null, dueDate: '2026-12-20' }, 0, today)).toBe('soon');
    expect(serviceState({ dueKm: 50000, dueDate: null }, 40000, today)).toBe('ok');
  });
  it('keeps only recent numeric samples', () => {
    let h = [];
    for (let i = 0; i < HISTORY_LENGTH + 5; i++) h = addSample(h, i);
    expect(h).toHaveLength(HISTORY_LENGTH);
    expect(addSample(h, '--')).toBe(h);
  });
  it('treats an unlocked servo as open', () => {
    expect(isDoorOpen({ door: 'CLOSED', servoState: 'UNLOCKED' })).toBe(true);
  });
});

describe('dashboard', () => {
  it('raises a written alert for smoke and clears it on reset', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /smoke leak/i }));
    expect(screen.getByRole('alert').textContent).toMatch(/smoke leak detected/i);
    expect(screen.getByText(/HAZARD/, { selector: 'span' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /reset normal/i }));
    expect(screen.queryByRole('alert')).toBeNull();
  });
  it('says live mode is not configured and offers no simulation there', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /live firebase/i }));
    expect(screen.getByText('Live mode not configured')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /smoke leak/i })).toBeNull();
  });
  it('can undo a completed service task', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /vehicle maintenance/i }));
    await user.click(screen.getAllByRole('button', { name: /done/i })[0]);
    expect(screen.queryByRole('heading', { name: /engine oil/i })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('heading', { name: /engine oil/i })).toBeTruthy();
  });
});

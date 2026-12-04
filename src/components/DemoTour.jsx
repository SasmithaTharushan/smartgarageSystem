import React, { useState } from 'react';

const KEY = 'garageos_tour_done';
const STEPS = [
  'This is the sandbox. Nothing here touches real hardware.',
  'Use the simulation buttons to raise smoke, gas or motion events and watch the cards react.',
  'Open the other tabs to see service reminders and the access log.',
];

const seen = () => {
  try {
    return localStorage.getItem(KEY) === 'yes';
  } catch {
    return false;
  }
};

export function DemoTour() {
  const [step, setStep] = useState(() => (seen() ? -1 : 0));
  if (step < 0) return null;

  const finish = () => {
    setStep(-1);
    try {
      localStorage.setItem(KEY, 'yes');
    } catch {
      /* storage unavailable */
    }
  };
  const last = step === STEPS.length - 1;

  return (
    <aside className="demo-tour" aria-label="Demo tour">
      <p aria-live="polite">
        <strong>Step {step + 1} of {STEPS.length}.</strong> {STEPS[step]}
      </p>
      <div>
        {!last && <button className="sim-action-btn" onClick={finish}>Skip tour</button>}
        <button className="sim-action-btn" onClick={last ? finish : () => setStep(step + 1)}>
          {last ? 'Finish' : 'Next'}
        </button>
      </div>
    </aside>
  );
}

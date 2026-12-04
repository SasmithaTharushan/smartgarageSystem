import React from 'react';

/** A small line of recent readings, with the range written out for anyone who can't see it. */
export function Trend({ label, values }) {
  if (values.length < 2) return <p className="trend-note">{label}: waiting for more readings</p>;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const points = values
    .map((v, i) => `${(i / (values.length - 1)) * 200},${38 - ((v - lo) / (hi - lo || 1)) * 36}`)
    .join(' ');
  return (
    <figure className="trend">
      <figcaption className="trend-note">
        {label}: last {values.length} readings, {lo} to {hi} ppm
      </figcaption>
      <svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </figure>
  );
}

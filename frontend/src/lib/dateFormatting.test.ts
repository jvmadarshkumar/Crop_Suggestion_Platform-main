import assert from 'node:assert/strict';
import test from 'node:test';

import { formatAxisDay, formatObservationDate, formatTimestamp } from './dateFormatting.ts';

test('formats observation dates and short chart ticks in en-IN', () => {
  assert.equal(formatObservationDate('2026-12-02'), '2 Dec 2026');
  assert.equal(formatAxisDay(Date.parse('2026-12-02T00:00:00Z') / 1000), '2 Dec');
});

test('formats provider timestamps in Indian Standard Time across midnight', () => {
  assert.equal(formatTimestamp('2026-12-02T10:01:00.000Z'), '2 Dec 2026, 3:31 PM');
  assert.equal(formatTimestamp('2026-12-02T23:45:00.000Z'), '3 Dec 2026, 5:15 AM');
  assert.equal(formatTimestamp('invalid'), 'Unavailable');
});


import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildVisitIcs } from './ics.ts';

test('ics contains uid and utc stamps', () => {
  const ics = buildVisitIcs({
    uid: 'visit-1@tivela.ma',
    startsAt: new Date('2026-01-12T10:00:00.000Z'),
    endsAt: new Date('2026-01-12T11:00:00.000Z'),
    title: 'Visite Tivela',
    description: 'Confirmé'
  });
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /UID:visit-1@tivela.ma/);
  assert.match(ics, /DTSTART:20260112T100000Z/);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reminderIsDue,REMINDER_DUE_AT} from '../lib/registrations/reminder-schedule.ts';
test('prepare reminders ahead of time and stop scheduling at 09:00 Vietnam on the day before the event',()=>{
 assert.equal(REMINDER_DUE_AT,'2026-12-05T02:00:00.000Z');
 assert.equal(reminderIsDue(new Date('2026-11-30T23:59:59Z')),false);
 assert.equal(reminderIsDue(new Date('2026-12-02T02:00:00Z')),true);
 assert.equal(reminderIsDue(new Date('2026-12-05T01:59:59Z')),true);
 assert.equal(reminderIsDue(new Date('2026-12-05T02:00:00Z')),false);
 assert.equal(reminderIsDue(new Date('2026-12-05T16:59:59Z')),false);
 assert.equal(reminderIsDue(new Date('2026-12-05T17:00:00Z')),false);
 assert.equal(reminderIsDue(new Date('2027-12-05T02:00:00Z')),false);
});

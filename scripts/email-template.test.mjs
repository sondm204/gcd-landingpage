import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registrationEmailTemplate} from '../lib/registrations/email-template.ts';
test('email template escapes submitted content and includes event/check-in details',()=>{
 const html=registrationEmailTemplate('<img src=x onerror=alert(1)>','GCD2026-ABCDEF123456');
 assert(!html.includes('<img src=x'));
 assert(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
 assert(html.includes('GCD2026-ABCDEF123456'));
 assert(html.includes('06/12/2026'));
 assert(html.includes('width="600"'));
 assert(html.includes('role="presentation"'));
 assert(html.includes('src="cid:registration-checkin"'));
 assert(!html.includes('đính kèm'));
});

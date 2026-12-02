# Registration management and check-in

V25 makes the Facebook profile optional and adds independent reminder email tracking. Run `pnpm db:migrate` before deployment. Registration success shows the Zalo group QR generated from `registrationLinks.zalo`; keep the personal check-in QR separate.

Official website/social/Zalo links are maintained in `lib/registrations/links.ts` and appear in confirmation and reminder emails. Emails embed only the personal check-in QR using CID; Zalo uses a button/link. The registration success page shows success feedback and the Zalo group QR, without displaying the personal registration code or check-in QR.

Only full admins can send reminders. At `/admin/attendees`, use the bell icon **Gửi email nhắc lịch** on the intended registration and confirm. This sends one reminder to that registration's current email address. Manual sending remains available. V26 adds the protected automatic reminder job described in `docs/scheduled-reminders.md`. Confirmations and reminders keep independent status/provider IDs; the existing signed Resend webhook updates delivery/bounce status for each. Editing registration details resets both email tracking statuses so outdated delivery events cannot mark new contact details as delivered.

Apply V21 with `pnpm db:migrate` before deployment. `/admin/attendees` supports search, editing, soft deletion, check-in and individual email sending. Deleted records disappear from lists/exports and cannot check in; their phone/email remain reserved to preserve registration idempotency.

Check-in accepts the full unique registration reference, e.g. `GCD2026-XXXXXXXXXXXX`. Each registration can check in once. Confirmation emails show the registration code and matching QR inline using CID; neither is shown on the registration success page. Admin can type/paste the code or use the check-in button on the search result.

Set `RESEND_API_KEY` and `REGISTRATION_EMAIL_FROM` in deployment environment variables after verifying your sender domain with Resend. Empty config never simulates sending: registration succeeds, email stays pending, and admin can send it later. No real mail credentials are included.

Configure a Resend webhook at `/api/registrations/email-webhook`, subscribe to `email.delivered` and `email.bounced`, and set `RESEND_WEBHOOK_SECRET`. Signatures and timestamps are verified before database updates. “Sent” means the provider accepted the message; “Delivered” means the provider confirmed delivery, not that the recipient read it. Resending replaces tracking with the latest email. The send operation uses a two-minute lease to prevent concurrent duplicates. If a timeout makes the result uncertain, verify in Resend before resending.

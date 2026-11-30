# Registration management and check-in

Apply V21 with `pnpm db:migrate` before deployment. `/admin/attendees` supports search, editing, soft deletion, check-in and individual email sending. Deleted records disappear from lists/exports and cannot check in; their phone/email remain reserved to preserve registration idempotency.

Check-in accepts the full unique registration reference, e.g. `GCD2026-XXXXXXXXXXXX`. Each registration can check in once. Registration confirmation shows this code and a QR containing the same code. Confirmation emails display the QR inside the HTML body using an inline CID image. Admin can type/paste the code or use the check-in button on the search result.

Set `RESEND_API_KEY` and `REGISTRATION_EMAIL_FROM` in deployment environment variables after verifying your sender domain with Resend. Empty config never simulates sending: registration succeeds, email stays pending, and admin can send it later. No real mail credentials are included.

Configure a Resend webhook at `/api/registrations/email-webhook`, subscribe to `email.delivered` and `email.bounced`, and set `RESEND_WEBHOOK_SECRET`. Signatures and timestamps are verified before database updates. “Sent” means the provider accepted the message; “Delivered” means the provider confirmed delivery, not that the recipient read it. Resending replaces tracking with the latest email. The send operation uses a two-minute lease to prevent concurrent duplicates. If a timeout makes the result uncertain, verify in Resend before resending.

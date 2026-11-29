# Toast notifications

`ToastProvider` is mounted once inside the locale layout and remains available across page navigation. It follows the event navy/gold palette and translates registered message IDs through `useCopy`.

For a new client-side action:

```tsx
const toast = useToast();
// Only after the server confirms success:
toast("toast.signedIn");
// In the error handler:
toast(message, "error");
```

Import from `@/app/components/toast-provider`. Components that already maintain inline feedback can instead call `useToastFeedback(error, successMessage)` once, before any conditional returns. Keep field errors and important confirmation details inline. Do not use both methods for the same result.

Success messages dismiss after 6 seconds; errors after 9 seconds. Hover/focus pauses dismissal. At most four messages appear; identical messages replace each other. Do not send personal information or credentials to toast messages. Avoid toasts for routine background refreshes and individual gameplay actions.

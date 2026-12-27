import { Dialog, DialogBackdrop, DialogPanel, DialogTitle, Description } from "@headlessui/react";
import { Button } from "./Button";

// Bottom sheet on phones, centered card on larger screens. Also used as the shell for the OTP dialog.
export function Sheet({ open, onClose, title, description, children }) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-[90]">
      <DialogBackdrop className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] transition-opacity data-[closed]:opacity-0" />
      <div className="fixed inset-0 flex items-end justify-center sm:items-center sm:p-4">
        <DialogPanel className="w-full animate-slide-up rounded-t-sheet bg-white p-6 pb-8 shadow-float sm:max-w-sm sm:rounded-2xl sm:pb-6">
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line sm:hidden" aria-hidden="true" />
          <DialogTitle className="text-lg font-bold text-ink">{title}</DialogTitle>
          {description ? <Description className="mt-1.5 text-sm text-muted">{description}</Description> : null}
          {children}
        </DialogPanel>
      </div>
    </Dialog>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "primary",
  loading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Sheet open={open} onClose={onCancel} title={title} description={message}>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button variant={tone === "danger" ? "danger" : "primary"} onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </div>
    </Sheet>
  );
}

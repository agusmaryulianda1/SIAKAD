import { X } from "lucide-react";

function Notice({ message, onDismiss }) {
  return (
    <div className={message ? "flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900" : undefined}>
      <p role="status" className="flex-1">{message}</p>
      {message && onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
          className="rounded p-1 hover:bg-blue-100"
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default Notice;

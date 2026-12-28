import { useLayoutEffect, useRef } from "react";

function AdminDialog({ children, onClose, titleId, className = "" }) {
  const dialogRef = useRef(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-xl bg-white shadow-xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm ${className}`}
    >
      {children}
    </dialog>
  );
}

export default AdminDialog;

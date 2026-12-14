import { useEffect, useRef } from "react";

export function ConfirmModal({ open, title, message, confirmLabel = "Confirmar", danger = false, onConfirm, onCancel }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onCancel();
      }}
      className="m-auto w-[min(92vw,440px)] rounded-[28px] border border-white/15 bg-card p-0 text-white shadow-[0_24px_60px_rgba(0,0,0,0.6)] backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="grid gap-3 p-7">
        <p className={`text-[13px] font-extrabold tracking-[0.14em] uppercase ${danger ? "text-[#ff3347]" : "text-lime"}`}>
          {danger ? "Atención" : "Confirmar"}
        </p>
        <h2 id="confirm-title" className="text-2xl font-extrabold tracking-[-0.02em]">
          {title}
        </h2>
        <p id="confirm-message" className="text-muted">
          {message}
        </p>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-white/20 px-5 text-sm font-extrabold hover:bg-white/8"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`inline-flex min-h-11 cursor-pointer items-center rounded-full px-5 text-sm font-extrabold ${
              danger ? "bg-[#ff3347] text-white hover:bg-[#ff5163]" : "bg-lime text-ink hover:bg-[#c6ff6a]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

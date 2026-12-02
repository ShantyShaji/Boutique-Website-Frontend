import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const AlertContext = createContext(null);

export function useAlert() {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error("useAlert must be used within <AlertProvider>");
  return ctx;
}

let nextId = 0;

export function AlertProvider({ children }) {
  // Toast stack
  const [toasts, setToasts] = useState([]);
  // Confirm modal state
  const [confirmState, setConfirmState] = useState(null);
  const confirmResolver = useRef(null);

  /* ───────── Toast ───────── */
  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (type, message, options = {}) => {
      const id = ++nextId;
      const duration = options.duration ?? 4200;
      setToasts((prev) => [...prev, { id, type, message, title: options.title }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const success = useCallback((message, options) => pushToast("success", message, options), [pushToast]);
  const error = useCallback((message, options) => pushToast("error", message, options), [pushToast]);
  const info = useCallback((message, options) => pushToast("info", message, options), [pushToast]);
  const warning = useCallback((message, options) => pushToast("warning", message, options), [pushToast]);

  /* ───────── Confirm ───────── */
  const confirm = useCallback((opts) => {
    // accept string OR object
    const config =
      typeof opts === "string"
        ? { message: opts }
        : opts || {};
    return new Promise((resolve) => {
      confirmResolver.current = resolve;
      setConfirmState({
        title: config.title ?? "Are you sure?",
        message: config.message ?? "",
        confirmText: config.confirmText ?? "Confirm",
        cancelText: config.cancelText ?? "Cancel",
        tone: config.tone ?? "default", // "default" | "danger"
      });
    });
  }, []);

  const handleConfirm = (val) => {
    if (confirmResolver.current) confirmResolver.current(val);
    confirmResolver.current = null;
    setConfirmState(null);
  };

  // ESC to close confirm
  useEffect(() => {
    if (!confirmState) return;
    const onKey = (e) => {
      if (e.key === "Escape") handleConfirm(false);
      if (e.key === "Enter") handleConfirm(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmState]);

  const api = { success, error, info, warning, confirm, toast: pushToast };

  return (
    <AlertContext.Provider value={api}>
      {children}

      {/* ───── Toast stack ───── */}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6">
        {toasts.map((t) => (
          <Toast key={t.id} {...t} onClose={() => dismiss(t.id)} />
        ))}
      </div>

      {/* ───── Confirm modal ───── */}
      {confirmState && (
        <ConfirmModal
          {...confirmState}
          onConfirm={() => handleConfirm(true)}
          onCancel={() => handleConfirm(false)}
        />
      )}
    </AlertContext.Provider>
  );
}

/* ─────────────────────────────────────────────
   Toast component
───────────────────────────────────────────── */
function Toast({ type, title, message, onClose }) {
  const [leaving, setLeaving] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const close = () => {
    setLeaving(true);
    setTimeout(onClose, 220);
  };

  const config = {
    success: {
      icon: (
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      ),
      tone: "text-[#1f3a34] bg-[#1f3a34]/8",
      bar: "bg-[#1f3a34]",
      defaultTitle: "Success",
    },
    error: {
      icon: (
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" d="M12 8v4m0 4h.01" />
          <circle cx="12" cy="12" r="10" />
        </svg>
      ),
      tone: "text-red-600 bg-red-50",
      bar: "bg-red-500",
      defaultTitle: "Error",
    },
    warning: {
      icon: (
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
        </svg>
      ),
      tone: "text-amber-700 bg-amber-50",
      bar: "bg-amber-500",
      defaultTitle: "Notice",
    },
    info: {
      icon: (
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" />
          <path strokeLinecap="round" d="M12 8h.01M12 11v5" />
        </svg>
      ),
      tone: "text-stone-600 bg-stone-100",
      bar: "bg-stone-400",
      defaultTitle: "Info",
    },
  }[type] || {};

  return (
    <div
      role="status"
      className={`pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-2xl border border-[#eae5db] bg-[#fbfaf6] p-3.5 pl-4 shadow-[0_18px_40px_-20px_rgba(22,32,29,0.3)] transition-all duration-300 ${
        mounted && !leaving ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
      }`}
    >
      {/* Left accent bar */}
      <span className={`absolute inset-y-2 left-0 w-[3px] rounded-full ${config.bar}`} />

      <span className={`mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full ${config.tone}`}>
        {config.icon}
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
          {title || config.defaultTitle}
        </p>
        <p className="mt-0.5 text-[13.5px] leading-snug text-[#16201d]">{message}</p>
      </div>

      <button
        type="button"
        onClick={close}
        aria-label="Dismiss"
        className="-mr-1 -mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-stone-400 transition hover:bg-stone-100 hover:text-[#16201d]"
      >
        <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
          <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Confirm modal component
───────────────────────────────────────────── */
function ConfirmModal({ title, message, confirmText, cancelText, tone, onConfirm, onCancel }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const danger = tone === "danger";

  return (
    <div
      role="dialog"
      aria-modal="true"
      className={`fixed inset-0 z-[110] flex items-end justify-center bg-[#16201d]/40 backdrop-blur-sm transition-opacity duration-300 sm:items-center ${
        mounted ? "opacity-100" : "opacity-0"
      }`}
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-md rounded-[28px] border border-[#eae5db] bg-[#fbfaf6] p-7 shadow-[0_40px_100px_-30px_rgba(22,32,29,0.4)] transition-all duration-300 sm:mx-6 sm:p-8 ${
          mounted ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        }`}
      >
        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/25 to-transparent" />

        <p className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
          {danger ? "Please confirm" : "Confirm"}
        </p>

        <h3 className="mt-3 font-serif text-[26px] leading-[1.15] tracking-tight text-[#16201d]">
          {title}
        </h3>

        {message && (
          <p className="mt-2.5 text-[14.5px] leading-relaxed text-stone-500">{message}</p>
        )}

        <div className="mt-7 flex gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-full border border-[#eae5db] bg-transparent py-3 text-[13.5px] font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-[#16201d]"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            autoFocus
            className={`flex-1 rounded-full py-3 text-[13.5px] font-medium text-white shadow-[0_14px_30px_-12px_rgba(31,58,52,0.5)] transition-all duration-300 active:scale-[0.99] ${
              danger
                ? "bg-red-600 hover:bg-red-700"
                : "bg-[#1f3a34] hover:bg-[#16201d]"
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AlertProvider;
const variants = {
  default: "text-slate-600 hover:bg-slate-100 hover:text-blue-700",
  edit: "text-blue-700 hover:bg-blue-50",
  info: "text-sky-700 hover:bg-sky-50",
  activate: "text-blue-700 hover:bg-blue-50",
  deactivate: "text-red-600 hover:bg-red-50",
  danger: "text-red-700 hover:bg-red-50",
  warning: "text-amber-700 hover:bg-amber-50",
};

function ActionButton({ icon: Icon, label, title = label, onClick, variant = "default", size = 17, disabled = false }) {
  return <button type="button" onClick={onClick} aria-label={label} title={title} disabled={disabled} className={`inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-lg p-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:pointer-events-none disabled:opacity-50 ${variants[variant] || variants.default}`}>
    <Icon size={size} aria-hidden="true" />
  </button>;
}

export default ActionButton;

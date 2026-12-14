import { useEffect, useId, useRef, useState } from "react";

export function Dropdown({ id, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef(null);
  const listId = useId();
  const selected = options.findIndex((option) => option.value === value);

  useEffect(() => {
    if (!open) return;
    const close = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  function openList() {
    setActive(Math.max(selected, 0));
    setOpen(true);
  }

  function choose(index) {
    onChange(options[index].value);
    setOpen(false);
  }

  function onKeyDown(event) {
    if (event.key === "Escape") return setOpen(false);
    if (event.key === "Tab") return setOpen(false);
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) event.preventDefault();
    if (!open) {
      if (event.key !== "Enter" && event.key !== " " && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      return openList();
    }
    if (event.key === "ArrowDown") setActive((active + 1) % options.length);
    if (event.key === "ArrowUp") setActive((active - 1 + options.length) % options.length);
    if (event.key === "Enter" || event.key === " ") choose(active);
  }

  return (
    <div ref={root} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border bg-ink px-3.5 py-3 text-left font-medium outline-none focus:border-lime ${open ? "border-lime" : "border-white/15"}`}
      >
        <span className="truncate">{options[selected]?.label}</span>
        <svg
          viewBox="0 0 20 20"
          width="16"
          height="16"
          aria-hidden="true"
          className={`shrink-0 text-lime transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute top-[calc(100%+8px)] right-0 left-0 z-20 grid gap-1 overflow-hidden rounded-2xl border border-white/15 bg-card p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              role="option"
              aria-selected={index === selected}
              onPointerEnter={() => setActive(index)}
              onClick={() => choose(index)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-bold ${
                index === active ? "bg-white/8" : ""
              } ${index === selected ? "text-lime" : "text-white"}`}
            >
              {option.label}
              {index === selected ? (
                <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                  <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

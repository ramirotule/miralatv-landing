import { useEffect, useState } from "react";
import { Logo } from "./Logo.jsx";
import { Button } from "./Button.jsx";

const links = [
  ["#que-incluye", "De qué va"],
  ["#precios", "Precios"],
  ["#como", "Cómo se mira"],
  ["#faq", "Preguntas"],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", open);
    return () => document.body.classList.remove("overflow-hidden");
  }, [open]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 border-b bg-[rgba(12,12,16,0.94)] ${stuck ? "border-white/10" : "border-transparent"}`}
    >
      <div className="mx-auto flex min-h-[76px] max-w-[1180px] items-center justify-between gap-4 px-5 py-3">
        <Logo />
        <button
          type="button"
          className="relative z-[2] grid h-11 w-11 cursor-pointer place-content-center gap-[5px] border-0 bg-transparent desk:hidden"
          aria-expanded={open}
          aria-controls="nav"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">Menú</span>
          <span className="block h-0.5 w-[22px] rounded-sm bg-white" />
          <span className="block h-0.5 w-[22px] rounded-sm bg-white" />
          <span className="block h-0.5 w-[22px] rounded-sm bg-white" />
        </button>
        <nav
          id="nav"
          aria-label="Principal"
          className={`${open ? "flex" : "hidden"} fixed inset-0 z-[1] flex-col items-start gap-2 bg-ink px-7 pt-[110px] pb-10 desk:static desk:z-auto desk:flex desk:flex-row desk:items-center desk:gap-[22px] desk:bg-transparent desk:p-0`}
        >
          {links.map(([href, label]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="py-2 text-[28px] font-bold desk:p-0 desk:text-[15px] desk:text-[#eee]"
            >
              {label}
            </a>
          ))}
          <Button href="#precios" className="mt-3 w-max text-base desk:mt-0 desk:text-[15px]" onClick={() => setOpen(false)}>
            Suscribirme
          </Button>
        </nav>
      </div>
    </header>
  );
}

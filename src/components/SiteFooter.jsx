import { Logo } from "./Logo.jsx";

const links = [
  ["#que-incluye", "De qué va"],
  ["#precios", "Precios"],
  ["#como", "Cómo se mira"],
  ["#faq", "Preguntas"],
];

export function SiteFooter() {
  return (
    <footer className="mx-auto max-w-[1180px] px-5 pt-7 pb-12">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-[18px] desk:flex-row desk:items-center desk:justify-between">
        <Logo />
        <nav aria-label="Pie" className="flex flex-wrap gap-x-[18px] gap-y-3.5 text-muted">
          {links.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
      </div>
      <p className="mt-4 text-sm text-[#8d8d99]">
        © {new Date().getFullYear()} miralaTV · Argentina. Todo lo que querés ver.
      </p>
    </footer>
  );
}

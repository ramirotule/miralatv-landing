import { Link } from "react-router-dom";

export function Logo() {
  return (
    <Link to="/" className="relative z-[2] inline-flex items-center gap-2.5" aria-label="miralaTV, inicio">
      <span className="grid h-[38px] w-[42px] shrink-0 place-items-center text-lime" aria-hidden="true">
        <svg viewBox="0 0 48 44" className="h-[38px] w-[42px]">
          <path
            d="M15.5 11.5 24 4.5l8.5 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="3.5" y="11" width="41" height="25" rx="6" fill="none" stroke="currentColor" strokeWidth="3.2" />
          <path d="M20 18.2v11.2l9.6-5.6-9.6-5.6z" fill="currentColor" />
          <rect x="16" y="38.2" width="16" height="3.2" rx="1.6" fill="currentColor" />
        </svg>
      </span>
      <span className="text-[26px] leading-none font-extrabold tracking-[-0.04em]">
        mirala<span className="text-lime">TV</span>
      </span>
    </Link>
  );
}

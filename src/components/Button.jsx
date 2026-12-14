export function Button({ href, children, className = "", block = false, ...props }) {
  const classes = `inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-lime px-[22px] text-base font-extrabold text-ink transition duration-150 hover:-translate-y-px hover:bg-[#c6ff6a] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-white ${block ? "w-full" : ""} ${className}`;
  if (href) {
    const external = href.startsWith("http");
    return (
      <a
        href={href}
        className={classes}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}

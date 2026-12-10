export interface JumpLink {
  href: string;
  label: string;
}

export function ResourceJumpLinks({ links }: { links: JumpLink[] }) {
  if (!links.length) return null;
  return (
    <nav aria-label="Jump to a Learning Center section" className="bg-white border-b border-border px-4 sm:px-6 py-4">
      <ul className="mx-auto max-w-[1000px] flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="inline-flex min-h-[44px] items-center rounded-full border border-border px-4 text-sm font-medium text-navy transition-colors hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

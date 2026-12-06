import type { ReactNode } from "react";

const CALENDLY_URL =
  "https://calendly.com/prosperityplanningandadvisory/clarity-session";

interface CalendlyButtonProps {
  children: ReactNode;
  className?: string;
  url?: string;
}

export function CalendlyButton({
  children,
  className = "",
  url = CALENDLY_URL,
}: CalendlyButtonProps) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

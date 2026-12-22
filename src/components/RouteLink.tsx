import type { MouseEvent, ReactNode } from "react";

interface RouteLinkProps {
  href: string;
  /** The page's own navigation (as the old button ran it). Without it, the link is followed normally. */
  onNavigate?: () => void;
  className?: string;
  "aria-label"?: string;
  children: ReactNode;
}

/**
 * A real link for navigation that used to be a button: crawlers and the
 * prerendered HTML see the destination in href, a plain click still runs the
 * page's own handler, and a modified click (new tab, new window) is left to
 * the browser.
 */
export default function RouteLink({ href, onNavigate, className, children, ...rest }: RouteLinkProps) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigate || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate();
  };

  return (
    <a href={href} onClick={handleClick} className={className} aria-label={rest["aria-label"]}>
      {children}
    </a>
  );
}

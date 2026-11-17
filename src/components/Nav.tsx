"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Explore" },
  { href: "/words", label: "All words" },
  { href: "/browse/a", label: "A to Z" },
];

export function Nav() {
  const path = usePathname();
  const current = (href: string) =>
    href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`) || (href === "/browse/a" && path.startsWith("/browse/"));
  return (
    <nav aria-label="Primary" className="nav">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} aria-current={current(l.href) ? "page" : undefined}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

/** Same links with no active state. Shown while the route is resolving. */
export function NavFallback() {
  return (
    <nav aria-label="Primary" className="nav">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

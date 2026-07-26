import Link from "next/link";
import { Logo } from "@/components/logo";
import { LogoutButton } from "@/components/logout-button";

export function RoleHeader({
  name,
  links,
  extra,
}: {
  name: string;
  links: { href: string; label: string }[];
  extra?: React.ReactNode;
}) {
  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
        <div className="flex items-center gap-8">
          <Logo href="/" />
          <nav className="hidden sm:flex items-center gap-6">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-stone-600 hover:text-stone-900"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          {extra}
          <span className="text-sm text-stone-500 hidden sm:inline">{name}</span>
          <LogoutButton />
        </div>
      </div>
      <nav className="sm:hidden flex items-center gap-4 px-6 pb-3 -mt-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="text-sm font-medium text-stone-600 hover:text-stone-900"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

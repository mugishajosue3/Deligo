import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 shrink-0">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white font-bold text-sm">
        D
      </span>
      <span className="text-lg font-semibold tracking-tight text-stone-900">
        Deligo
      </span>
    </Link>
  );
}

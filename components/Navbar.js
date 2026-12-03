"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const links = [
  ["Dashboard", "/"],
  ["Internships", "/internships"],
  ["Verification", "/verification"],
  ["Experiences", "/experiences"]
];

export default function Navbar() {
  const pathname = usePathname();
  return (
    <header className="border-b-4 border-lpu bg-lpu-black text-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-3">
          <span className="rounded-md bg-white px-2 py-1">
            <Image src="/logo.png" alt="Lovely Professional University" width={96} height={27} priority />
          </span>
          <span className="text-lg font-extrabold tracking-tight">Internship <span className="text-lpu">Check</span></span>
        </Link>
        <div className="flex flex-wrap gap-1 text-sm font-semibold">
          {links.map(([label, href]) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link key={href} href={href}
                className={`rounded-lg px-3 py-2 transition ${active ? "bg-lpu text-white" : "text-neutral-300 hover:bg-neutral-800 hover:text-white"}`}>
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}

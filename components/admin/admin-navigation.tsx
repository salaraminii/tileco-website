"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/team", label: "Team" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/settings", label: "Website settings" },
];

export function AdminNavigation() {
  const pathname = usePathname();
  return <nav className="mt-6 flex flex-wrap gap-x-5 gap-y-3 lg:flex-col lg:gap-1" aria-label="Admin navigation">{items.map((item) => {
    const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
    return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`min-h-11 content-center border-l-2 pl-3 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-emerald-800 ${active ? "border-emerald-900 text-emerald-950" : "border-transparent text-stone-700 hover:text-emerald-900"}`}>{item.label}</Link>;
  })}</nav>;
}

"use client";

import { usePathname, useSearchParams } from "next/navigation";

export function PreviewBanner() {
  const pathname = usePathname(), searchParams = useSearchParams();
  const redirect = `${pathname}${searchParams.size ? `?${searchParams}` : ""}`;
  return <aside className="fixed inset-x-0 bottom-4 z-[90] mx-auto flex w-fit items-center gap-4 border border-[#f7f5ef]/35 bg-[#203128] px-4 py-3 text-sm text-[#f7f5ef] shadow-sm" role="status"><span>Preview mode</span><a className="underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3" href={`/api/admin/preview/exit?redirect=${encodeURIComponent(redirect)}`}>Exit preview</a></aside>;
}

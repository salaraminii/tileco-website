import Link from "next/link";

export default function NotFound() { return <main className="surface-light grid min-h-[100svh] place-items-center px-6 text-center text-[#203128]"><div><p className="eyebrow text-[#69796b]">404</p><h1 className="display mt-5 text-5xl sm:text-6xl">Page not found.</h1><Link className="button button-dark mt-9" href="/en">Return to TileCo<span className="arrow">↗</span></Link></div></main>; }

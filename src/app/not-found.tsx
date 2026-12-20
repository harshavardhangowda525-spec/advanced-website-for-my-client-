import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-screen flex-col items-center justify-center gap-6 bg-obsidian px-6 text-center text-pearl">
      <p className="eyebrow">404</p>
      <h1 className="font-serif text-6xl">This page took a wrong turn.</h1>
      <Link href="/" className="rounded-full bg-pearl px-7 py-4 text-sm font-semibold text-obsidian">Back to Endo Dental Clinic</Link>
    </main>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-[720px] px-5 py-20 text-center">
      <h1 className="text-2xl font-semibold tracking-[-0.02em]">We can&apos;t find that page</h1>
      <p className="mt-2 text-[15px] text-body">It may have moved. The Help Center is a good place to start.</p>
      <Link href="/help" className="mt-6 inline-flex h-11 md:h-10 items-center rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:opacity-85">
        Go to the Help Center
      </Link>
    </main>
  );
}

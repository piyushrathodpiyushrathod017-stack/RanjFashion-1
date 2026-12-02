import Link from "next/link";

export default function LocaleNotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-beige px-6 text-center">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-black/50">
        404
      </p>
      <h1 className="mb-4 font-heading text-4xl font-bold">Page not found</h1>
      <p className="mb-8 max-w-md text-black/60">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/en"
        className="inline-flex items-center justify-center rounded-md bg-black px-6 py-3 font-medium text-white transition-colors hover:bg-black/90"
      >
        Back to store
      </Link>
    </div>
  );
}

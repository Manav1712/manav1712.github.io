import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ padding: "48px 24px", maxWidth: "720px", margin: "0 auto" }}>
      <h1>Page not found</h1>
      <p style={{ color: "var(--color-text-secondary)" }}>
        The page you requested does not exist.
      </p>
      <p>
        <Link href="/">Return Home</Link>
      </p>
    </main>
  );
}

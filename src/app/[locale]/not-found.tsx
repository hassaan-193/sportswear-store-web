import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap section center notfound">
      <h1 className="h1">404</h1>
      <p className="muted">This page does not exist.</p>
      <Link className="btn" href="/en">Home</Link>
    </div>
  );
}

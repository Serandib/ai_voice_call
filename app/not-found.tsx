import Link from "next/link";

export default function NotFound() {
  return (
    <main className="login-wrap">
      <div className="login">
        <p className="kicker">Missing line</p>
        <h1>That page is not on the desk.</h1>
        <Link className="btn primary" href="/">
          Back to the lines
        </Link>
      </div>
    </main>
  );
}

import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-[720px] px-6 pt-20 pb-40 text-center sm:px-10">
      <h1 className="title-gradient m-0 text-[34px] font-bold">We could not find that page</h1>
      <p className="mt-4 text-ink-soft">The link may be old or mistyped.</p>
      <Link to="/" className="btn bp mt-6">
        Go to home
      </Link>
    </section>
  );
}

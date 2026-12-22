import { Link } from 'react-router';

/** A clear placeholder for pages that are designed but not built yet. */
export function ComingSoonPage({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-[720px] px-6 pt-20 pb-40 text-center sm:px-10">
      <h1 className="title-gradient m-0 text-[34px] font-bold">{title}</h1>
      <p className="mt-4 text-ink-soft">
        This page is designed and will be built in an upcoming sprint.
      </p>
      <Link to="/" className="btn bw mt-6">
        Back to home
      </Link>
    </section>
  );
}

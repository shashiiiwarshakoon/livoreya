import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { PinIcon } from '../components/Icons';
import { api, ApiError } from '../lib/api';
import type { Division } from '../lib/types';

/**
 * Sprint 1 home page: the hero from the design plus the 13 divisions, loaded live from the API.
 * The full home page (persona picker, best matches, review examples) is built in a later sprint.
 */
export function HomePage() {
  const [divisions, setDivisions] = useState<Division[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<{ divisions: Division[] }>('/divisions')
      .then((res) => setDivisions(res.divisions))
      .catch((err: unknown) =>
        setError(err instanceof ApiError ? err.message : 'Could not load the divisions.'),
      );
  }, []);

  return (
    <section className="mx-auto max-w-[1160px] px-6 pt-20 pb-40 sm:px-10">
      <span className="chip">
        <PinIcon size={16} />
        13 divisions of Colombo District
      </span>
      <h1 className="title-gradient mt-6 mb-5 max-w-[720px] text-[clamp(40px,6vw,64px)] leading-[1.04] font-bold">
        Find a neighbourhood that fits your life.
      </h1>
      <p className="m-0 max-w-[620px] text-lg leading-relaxed text-ink-soft">
        See how safe, connected and liveable an area really is, scored from residents&apos; own
        reviews and nearby amenities, and explained in plain words.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/explore" className="btn bp">
          Explore the map
        </Link>
        <Link to="/auth?tab=signup" className="btn bw">
          Create an account
        </Link>
      </div>

      <div className="card mt-16 p-6 sm:p-8">
        <h2 className="m-0 text-xl font-semibold">Divisions we cover</h2>
        {error && (
          <p role="alert" className="mt-3 mb-0 text-danger">
            {error}
          </p>
        )}
        {!divisions && !error && (
          <p role="status" className="mt-3 mb-0 text-ink-muted">
            Loading divisions…
          </p>
        )}
        {divisions && (
          <ul className="m-0 mt-5 grid list-none grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3 p-0">
            {divisions.map((d) => (
              <li
                key={d.slug}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                lang="en"
              >
                <span className="block font-semibold">{d.name}</span>
                <span className="block text-sm text-ink-muted" lang="si">
                  {d.nameSi}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

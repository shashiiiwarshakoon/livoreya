import { Link, NavLink } from 'react-router';
import { useAuth } from '../auth/authContext';
import { Logo } from './Logo';

const NAV = [
  { to: '/explore', label: 'Explore map' },
  { to: '/places', label: 'Places' },
  { to: '/review', label: 'Write a review' },
  { to: '/about', label: 'How it works' },
];

export function Header() {
  const { user } = useAuth();
  return (
    <header className="hdr relative z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-6 py-[22px] sm:px-10">
      <Logo />
      <nav aria-label="Main" className="flex flex-wrap gap-x-7 gap-y-2 text-[15px] font-semibold">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => (isActive ? 'text-link' : 'text-ink hover:text-white')}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="flex flex-wrap gap-2.5">
        {user ? (
          <Link to="/account" className="btn bw">
            My account
          </Link>
        ) : (
          <Link to="/auth" className="btn bw">
            Log in
          </Link>
        )}
        <Link to="/owner/places/new" className="btn bp">
          List your place
        </Link>
      </div>
    </header>
  );
}

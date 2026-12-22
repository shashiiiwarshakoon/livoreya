import { Outlet } from 'react-router';
import { Header } from './Header';

/** Header on top, the page in the middle, the neon wave and a small footer at the bottom. */
export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 btn bp"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="relative z-[1] w-full flex-1">
        <Outlet />
      </main>
      <footer className="relative px-6 py-8 text-center text-sm text-ink-muted sm:px-10">
        <div
          aria-hidden="true"
          className="wave pointer-events-none absolute right-0 bottom-full left-0 -z-10 h-[230px]"
        />
        © {new Date().getFullYear()} Livoreya · Map data © OpenStreetMap contributors
      </footer>
    </div>
  );
}

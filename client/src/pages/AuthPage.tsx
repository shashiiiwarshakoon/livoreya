import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../auth/authContext';
import {
  BarsIcon,
  GlobeIcon,
  GoogleIcon,
  HomeIcon,
  LockIcon,
  MailIcon,
  PinIcon,
  SearchIcon,
  UserIcon,
} from '../components/Icons';
import { Logo } from '../components/Logo';
import { TextField } from '../components/TextField';
import { ApiError } from '../lib/api';

type Tab = 'login' | 'signup';
type SignupRole = 'user' | 'owner';

const ROLE_CHOICES: { id: SignupRole; title: string; sub: string; icon: ReactNode }[] = [
  {
    id: 'user',
    title: 'Find a place',
    sub: 'Explore areas, save places, write reviews',
    icon: <SearchIcon size={22} />,
  },
  {
    id: 'owner',
    title: 'List my place',
    sub: 'Add boarding, annex, apartment, house or land',
    icon: <HomeIcon size={22} />,
  },
];

/** Fades the skyline photo into the page at the top, bottom and right edge. */
const PHOTO_FADE = {
  maskImage:
    'linear-gradient(180deg,transparent 0,#000 12%,#000 74%,transparent 100%),linear-gradient(90deg,#000 82%,transparent 100%)',
  maskComposite: 'intersect',
  WebkitMaskImage:
    'linear-gradient(180deg,transparent 0,#000 12%,#000 74%,transparent 100%),linear-gradient(90deg,#000 82%,transparent 100%)',
  WebkitMaskComposite: 'source-in',
} as const;

/** Turns any error into { message, fields } for the form. */
function readError(err: unknown) {
  if (err instanceof ApiError) return { message: err.message, fields: err.fields };
  return { message: 'Something went wrong. Please try again.', fields: {} };
}

export function AuthPage() {
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get('tab') === 'signup' ? 'signup' : 'login';
  const setTab = (next: Tab) =>
    setParams(next === 'signup' ? { tab: 'signup' } : {}, { replace: true });

  return (
    <div className="relative flex min-h-screen flex-wrap">
      <div
        aria-hidden="true"
        className="wave pointer-events-none absolute right-0 bottom-0 left-0 z-[1] h-[230px]"
      />

      <aside className="relative flex min-h-[560px] flex-[1_1_480px] flex-col overflow-hidden p-8 sm:p-12">
        <div
          aria-hidden="true"
          className="absolute right-0 bottom-0 left-0 h-[min(540px,58%)] bg-[url(/skyline.jpg)] bg-cover bg-bottom bg-no-repeat"
          style={PHOTO_FADE}
        />
        <div className="relative">
          <Logo />
        </div>
        <div className="relative mt-16 max-w-[540px]">
          <h1 className="title-gradient mb-4 max-w-[440px] text-[44px] leading-[1.08] font-bold tracking-[-0.025em]">
            Your next home starts with the{' '}
            <span className="bg-[linear-gradient(90deg,#9B6BFF,#C04BF8)] bg-clip-text text-transparent">
              right
            </span>{' '}
            <span className="bg-[linear-gradient(90deg,#FB8FB1,#F631B6)] bg-clip-text text-transparent">
              street.
            </span>
          </h1>
          <p className="m-0 max-w-[440px] text-[17px] leading-relaxed text-[#DADDF4]">
            Save areas, compare places and share what living in your neighbourhood is really like.
          </p>
          <ul className="m-0 mt-6 flex list-none flex-wrap gap-2.5 p-0">
            <li className="chip">
              <PinIcon size={16} />
              13 divisions
            </li>
            <li className="chip">
              <BarsIcon size={16} />
              10 aspects scored
            </li>
            <li className="chip">
              <GlobeIcon size={16} />
              English · සිංහල
            </li>
          </ul>
        </div>
      </aside>

      <main className="relative z-[2] flex flex-[1_1_520px] items-center justify-center px-6 py-12 sm:px-8">
        <div className="relative w-full max-w-[508px] rounded-3xl border border-[rgba(170,150,255,0.3)] bg-[linear-gradient(180deg,rgba(40,38,108,0.8),rgba(20,22,66,0.84))] px-6 pt-[30px] pb-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_30px_80px_rgba(4,6,30,0.5),0_0_70px_rgba(150,70,240,0.22)] backdrop-blur-[18px] sm:px-10">
          <div
            aria-hidden="true"
            className="absolute -top-px right-[24%] left-[24%] h-0.5 rounded-sm bg-[linear-gradient(90deg,transparent,#C46BFF,transparent)]"
          />
          <div
            role="tablist"
            aria-label="Log in or sign up"
            className="mb-[30px] flex rounded-full border border-[rgba(170,150,255,0.3)] bg-[rgba(14,18,56,0.55)] p-[5px]"
          >
            {(['login', 'signup'] as const).map((t) => (
              <button
                key={t}
                role="tab"
                type="button"
                id={`tab-${t}`}
                aria-selected={tab === t}
                aria-controls={`panel-${t}`}
                onClick={() => setTab(t)}
                className={`btn min-h-[46px] flex-1 text-white ${tab === t ? 'bg-[linear-gradient(90deg,#5E50FB,#A23FF7)] shadow-[0_4px_14px_rgba(140,70,250,0.28)]' : 'bg-transparent'}`}
              >
                {t === 'login' ? 'Log in' : 'Sign up'}
              </button>
            ))}
          </div>

          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
            {tab === 'login' ? <LoginForm /> : <SignupForm />}
          </div>
        </div>
      </main>
    </div>
  );
}

function FormAlert({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="m-0 rounded-xl border border-[rgba(255,157,176,0.4)] bg-[rgba(255,120,150,0.1)] px-4 py-3 text-sm text-[#FFD3DC]"
    >
      {message}
    </p>
  );
}

/** "or" divider + Google button. Google sign-in is planned for a later sprint, so for now it explains that. */
function GoogleButton() {
  const [note, setNote] = useState(false);
  return (
    <>
      <div className="flex items-center gap-3 text-[13px] text-ink-muted" aria-hidden="true">
        <span className="h-px flex-1 bg-white/10" />
        or
        <span className="h-px flex-1 bg-white/10" />
      </div>
      <button type="button" className="btn bw" onClick={() => setNote(true)}>
        <GoogleIcon />
        Continue with Google
      </button>
      {note && (
        <p role="status" className="m-0 text-center text-[13px] text-ink-muted">
          Google sign-in is coming soon. Please use your email for now.
        </p>
      )}
    </>
  );
}

function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [error, setError] = useState<{ message: string; fields: Record<string, string> }>({
    message: '',
    fields: {},
  });
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError({ message: '', fields: {} });
    try {
      await login(form);
      // Go back to the page that asked for log in, or to the map.
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? '/explore', { replace: true });
    } catch (err) {
      setError(readError(err));
      setBusy(false);
    }
  }

  return (
    <>
      <h2 className="title-gradient m-0 mb-1.5 text-[30px] leading-tight font-bold">
        Welcome back
      </h2>
      <p className="m-0 mb-[26px] text-[#CDD0EC]">Log in to see your saved areas and places.</p>
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        <FormAlert message={Object.keys(error.fields).length ? '' : error.message} />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          icon={<MailIcon />}
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          error={error.fields.email}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          icon={<LockIcon />}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          error={error.fields.password}
        />
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="size-[18px]"
              checked={form.remember}
              onChange={(e) => setForm({ ...form, remember: e.target.checked })}
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="font-semibold">
            Forgot password?
          </Link>
        </div>
        <button type="submit" className="btn bp mt-1.5" disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
        <GoogleButton />
      </form>
    </>
  );
}

function SignupForm() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    role: 'user' as SignupRole,
    fullName: '',
    email: '',
    password: '',
    acceptTerms: false,
  });
  const [error, setError] = useState<{ message: string; fields: Record<string, string> }>({
    message: '',
    fields: {},
  });
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError({ message: '', fields: {} });
    try {
      const user = await register(form);
      // Owners go to their dashboard; everyone else picks who they are, to personalise scores.
      navigate(user.role === 'owner' ? '/owner' : '/onboarding', { replace: true });
    } catch (err) {
      setError(readError(err));
      setBusy(false);
    }
  }

  return (
    <>
      <h2 className="title-gradient m-0 mb-1.5 text-[30px] leading-tight font-bold">
        Create your account
      </h2>
      <p className="m-0 mb-5 text-[#CDD0EC]">Choose how you will use Livoreya.</p>
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        <FormAlert message={Object.keys(error.fields).length ? '' : error.message} />
        <fieldset className="m-0 mb-1 grid grid-cols-[repeat(auto-fit,minmax(min(100%,190px),1fr))] gap-3 border-0 p-0">
          <legend className="mb-2.5 text-sm font-semibold text-[#F4F3FA]">I want to</legend>
          {ROLE_CHOICES.map((r) => {
            const picked = form.role === r.id;
            return (
              <label
                key={r.id}
                className={`flex cursor-pointer flex-col gap-1.5 rounded-2xl border p-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#c79bff] ${
                  picked
                    ? 'border-select bg-[rgba(150,90,245,0.2)] shadow-[0_0_0_1px_rgba(177,103,242,0.22),0_0_18px_rgba(160,80,240,0.18)]'
                    : 'border-[rgba(170,150,255,0.3)] bg-[rgba(20,24,66,0.55)]'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={r.id}
                  checked={picked}
                  onChange={() => setForm({ ...form, role: r.id })}
                  className="sr-only"
                />
                <span className="text-[#ECEAFF]">{r.icon}</span>
                <span className="font-semibold">{r.title}</span>
                <span className="text-[13px] leading-snug text-[#B4B1D2]">{r.sub}</span>
              </label>
            );
          })}
        </fieldset>
        {error.fields.role && <span className="field-error">{error.fields.role}</span>}
        <TextField
          label="Full name"
          autoComplete="name"
          placeholder="Your full name"
          icon={<UserIcon />}
          value={form.fullName}
          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          error={error.fields.fullName}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          icon={<MailIcon />}
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          error={error.fields.email}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="Create a password"
          hint="At least 8 characters, with a letter and a number."
          icon={<LockIcon />}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          error={error.fields.password}
        />
        <div>
          <label className="flex items-start gap-2.5 text-sm leading-normal text-[#DADDF4]">
            <input
              type="checkbox"
              className="mt-0.5 size-[18px] flex-none"
              checked={form.acceptTerms}
              onChange={(e) => setForm({ ...form, acceptTerms: e.target.checked })}
              aria-invalid={error.fields.acceptTerms ? true : undefined}
            />
            <span>
              I agree to the <Link to="/terms">terms</Link> and{' '}
              <Link to="/privacy">privacy policy</Link>. My reviews are shown without my name.
            </span>
          </label>
          {error.fields.acceptTerms && (
            <span className="field-error mt-1.5 block">{error.fields.acceptTerms}</span>
          )}
        </div>
        <button type="submit" className="btn bp mt-1" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
        <GoogleButton />
      </form>
    </>
  );
}

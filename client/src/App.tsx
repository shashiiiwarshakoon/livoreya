import { Route, Routes } from 'react-router';
import { RequireAuth } from './auth/RequireAuth';
import { Layout } from './components/Layout';
import { AccountPage } from './pages/AccountPage';
import { AuthPage } from './pages/AuthPage';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

/** Every page of the website. Pages marked ComingSoon are designed and get built sprint by sprint. */
export function App() {
  return (
    <Routes>
      {/* The log in page has its own full-screen layout, like the design. */}
      <Route path="/auth" element={<AuthPage />} />

      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="explore" element={<ComingSoonPage title="Explore map" />} />
        <Route path="places" element={<ComingSoonPage title="Places" />} />
        <Route path="review" element={<ComingSoonPage title="Write a review" />} />
        <Route path="about" element={<ComingSoonPage title="How it works" />} />
        <Route path="forgot-password" element={<ComingSoonPage title="Reset your password" />} />
        <Route path="terms" element={<ComingSoonPage title="Terms of use" />} />
        <Route path="privacy" element={<ComingSoonPage title="Privacy and your data" />} />

        <Route
          path="onboarding"
          element={
            <RequireAuth>
              <ComingSoonPage title="Who are you?" />
            </RequireAuth>
          }
        />
        <Route
          path="account"
          element={
            <RequireAuth>
              <AccountPage />
            </RequireAuth>
          }
        />
        <Route
          path="owner/*"
          element={
            <RequireAuth roles={['owner', 'admin']}>
              <ComingSoonPage title="Owner dashboard" />
            </RequireAuth>
          }
        />
        <Route
          path="admin/*"
          element={
            <RequireAuth roles={['admin']}>
              <ComingSoonPage title="Admin" />
            </RequireAuth>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

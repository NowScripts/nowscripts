// Polyfill Object.hasOwn for older headless Chromium (e.g. react-snap)
if (typeof Object.hasOwn !== 'function') {
  (Object as any).hasOwn = (object: any, property: PropertyKey) =>
    Object.prototype.hasOwnProperty.call(object, property);
}

// Handle SPA redirect from static 404.html if present
if (typeof window !== 'undefined' && window.location.search) {
  const redirectParam = new URLSearchParams(window.location.search).get('redirect');
  if (redirectParam) {
    const cleanPath = decodeURIComponent(redirectParam);
    window.history.replaceState(null, '', cleanPath);
  }
}

import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import TimeAgo from "javascript-time-ago";

import en from "javascript-time-ago/locale/en.json";
import ru from "javascript-time-ago/locale/ru.json";
import Auth from "./contexts/Auth";
import { ThemeProvider } from "./contexts/ThemeContext";
import { StudyTimeProvider } from "./contexts/StudyTimeContext";
import { HelmetProvider } from "react-helmet-async";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes cache
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});
TimeAgo.addDefaultLocale(en);
TimeAgo.addLocale(ru);

import { GoogleOAuthProvider } from '@react-oauth/google';
import { ErrorBoundary } from './components/ErrorBoundary';
import { getGoogleClientId, logGoogleConfigDiagnostic } from './config/googleAuth';

logGoogleConfigDiagnostic();

const googleClientId = getGoogleClientId();

const app = (
  <ErrorBoundary>
    <HelmetProvider>
      <BrowserRouter>
        <QueryClientProvider client={queryClient}>
          <Auth>
            <StudyTimeProvider>
              <ThemeProvider>
                <App />
              </ThemeProvider>
            </StudyTimeProvider>
          </Auth>
        </QueryClientProvider>
      </BrowserRouter>
    </HelmetProvider>
  </ErrorBoundary>
);

// GoogleOAuthProvider loads the Google Identity Services script, so it is only mounted
// with a real client ID. Without one the app renders normally and the Google button
// shows its unavailable state - Google is never initialised with a placeholder.
ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  googleClientId ? (
    <GoogleOAuthProvider clientId={googleClientId}>{app}</GoogleOAuthProvider>
  ) : (
    app
  )
);

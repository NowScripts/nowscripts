import {
  createContext,
  ReactNode,
  useContext,
  useState,
  useEffect,
} from "react";
import { url } from "../baseUrl";
import useLocalStorage from "../hooks/useLocalStorage";
import { httpRequest } from "../interceptor/axiosInterceptor";

export type User = {
  avatar: string;
  bio: string;
  email: string;
  name: string;
  _id: string;
  username?: string;
  role?: string;
  list: Array<any>;
  careerProfile?: {
    setupCompleted: boolean;
    studentOrProfessional?: "Student" | "Fresher" | "Professional";
    currentRole?: string;
    yearsOfExperience?: string;
    currentSkills?: string[];
    existingCertifications?: string[];
    targetCertification?: string;
    targetRole?: string;
    careerGoal?: string;
    weeklyLearningTime?: string;
  };
};

type ContextType = {
  user: User | undefined;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  retryAuth(): void;
  updateProfile(profile: Partial<User>): void;
  logout(): void;
  handleUser(user: User): void;
};

const Context = createContext<ContextType | undefined>(undefined);

type AuthProps = {
  children: ReactNode;
};

function isValidUserId(value: unknown): value is string {
  return typeof value === "string" && /^[a-fA-F0-9]{24}$/.test(value);
}

function removeStoredSession() {
  localStorage.removeItem("user");
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
}

// Supports tokens stored either as plain strings or JSON strings.
function readStoredToken(key: string): string | null {
  const stored = localStorage.getItem(key);

  if (!stored || stored === "undefined" || stored === "null") {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(stored);
    return typeof parsed === "string" && parsed.trim()
      ? parsed
      : null;
  } catch {
    return stored.trim() || null;
  }
}

export default function Auth({ children }: AuthProps) {
  const [user, setUser] = useLocalStorage<User | undefined>(
    "user",
    undefined
  );

  // Verify the session before exposing a cached user as authenticated.
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [verificationAttempt, setVerificationAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setIsLoading(true);
    setAuthError(null);
    const deadline = setTimeout(() => {
      controller.abort();
      if (active) {
        setAuthError("Session verification timed out. Please retry.");
        setIsLoading(false);
      }
    }, 15000);

    function clearInvalidSession() {
      setUser(undefined);
      setIsAuthenticated(false);
      removeStoredSession();
    }

    async function verifyAuth() {
      try {
        const token = readStoredToken("access_token");

        if (!token) {
          if (active) clearInvalidSession();
          return;
        }

        const res = await httpRequest.get(`${url}/auth/me`, { signal: controller.signal, timeout: 15000 });

        if (!active || controller.signal.aborted) return;

        const verifiedUser = res.data?.user;

        if (!verifiedUser || !isValidUserId(verifiedUser._id)) {
          clearInvalidSession();
          return;
        }

        setUser(verifiedUser);
        setIsAuthenticated(true);
      } catch (err: any) {
        if (!active) return;

        const status = err.response?.status;

        if (status === 401 || status === 403 || status === 404) {
          clearInvalidSession();
        } else {
          // Preserve stored credentials for a later retry,
          // but do not authenticate from cached user data.
          setIsAuthenticated(false);
          setAuthError("Unable to verify your session. Please retry.");
        }
      } finally {
        clearTimeout(deadline);
        if (active) setIsLoading(false);
      }
    }

    void verifyAuth();

    return () => {
      active = false;
      clearTimeout(deadline);
      controller.abort();
    };
  }, [verificationAttempt]);

  async function logout() {
    const refreshToken = readStoredToken("refresh_token");

    // Clear local authentication immediately.
    setUser(undefined);
    setIsAuthenticated(false);
    setIsLoading(false);
    removeStoredSession();

    try {
      if (refreshToken) {
        await httpRequest.post(
          `${url}/auth/logout`,
          { refresh_token: refreshToken },
          { timeout: 5000 }
        );
      }
    } catch {
      console.error("Could not notify the server about logout.");
    } finally {
      window.location.href = "/";
    }
  }

  function updateProfile(profile: Partial<User>) {
    if (!isAuthenticated || !user || profile._id !== user._id) return;
    // Profile edits cannot replace the verified identity, role, or tokens.
    setUser({ ...user, ...profile, _id: user._id, role: user.role });
  }

  function handleUser(nextUser: User) {
    // Reject old mock identities such as "nowadmin".
    if (!nextUser || !isValidUserId(nextUser._id)) {
      setUser(undefined);
      setIsAuthenticated(false);
      setIsLoading(false);
      removeStoredSession();

      console.error(
        "Login returned an invalid user ID. Check the login response."
      );
      return;
    }

    setAuthError(null);
    // Call this with the user returned by a successful login request.
    setUser(nextUser);
    setIsAuthenticated(true);
    setIsLoading(false);
  }

  const contextValue: ContextType = {
    user: isAuthenticated ? user : undefined,
    isAuthenticated,
    isLoading,
    authError,
    retryAuth: () => setVerificationAttempt(attempt => attempt + 1),
    updateProfile,
    logout,
    handleUser,
  };

  return (
    <Context.Provider value={contextValue}>
      {children}
    </Context.Provider>
  );
}

export function useAuth(): ContextType {
  const context = useContext(Context);

  if (!context) {
    throw new Error("useAuth must be used inside the Auth provider.");
  }

  return context;
}
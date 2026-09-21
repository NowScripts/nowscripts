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

  useEffect(() => {
    let active = true;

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

        const res = await httpRequest.get(`${url}/auth/me`);

        if (!active) return;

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
          console.error("Unable to verify session. Check the backend.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void verifyAuth();

    return () => {
      active = false;
    };
  }, []);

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

    // Call this with the user returned by a successful login request.
    setUser(nextUser);
    setIsAuthenticated(true);
    setIsLoading(false);
  }

  const contextValue: ContextType = {
    user: isAuthenticated ? user : undefined,
    isAuthenticated,
    isLoading,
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
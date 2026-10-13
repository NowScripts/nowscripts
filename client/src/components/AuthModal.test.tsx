// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  handleUser: vi.fn(),
  navigate: vi.fn(),
  setView: vi.fn(),
  closeModal: vi.fn(),
  state: {
    isOpen: true,
    view: "signup" as "login" | "signup",
    settingsStatus: "ready" as "loading" | "ready" | "disabled" | "error",
  },
}));

vi.mock("axios", () => ({ default: { post: mocks.post, get: vi.fn() } }));
vi.mock("react-router-dom", () => ({ useNavigate: () => mocks.navigate }));
vi.mock("../contexts/Auth", () => ({
  useAuth: () => ({ handleUser: mocks.handleUser }),
}));
vi.mock("../contexts/AuthModalContext", () => ({
  useAuthModal: () => ({
    isOpen: mocks.state.isOpen,
    settingsStatus: mocks.state.settingsStatus,
    retrySettings: vi.fn(),
    view: mocks.state.view,
    closeModal: mocks.closeModal,
    setView: mocks.setView,
    onSuccessCallback: null,
    clearCallback: vi.fn(),
    guestMessage: undefined,
  }),
}));
// Google stays unconfigured here, which is the production situation being fixed.
vi.mock("@react-oauth/google", () => ({
  GoogleOAuthProvider: ({ children }: { children: unknown }) => children,
  GoogleLogin: () => null,
}));

vi.stubEnv("VITE_API_URL", "http://localhost:5000");
vi.stubEnv("VITE_GOOGLE_CLIENT_ID", "missing-client-id");

const VALID_PASSWORD = "Str0ng!Pass";

let AuthModalComponent: typeof import("./AuthModal").AuthModal | undefined;
let container: HTMLDivElement;
let root: Root;

const axiosResponse = (data: unknown, status: number) => ({
  response: { status, data },
});

/** Renders the real AuthModal, which is imported only after the env stubs above. */
function renderModal() {
  if (!AuthModalComponent) throw new Error("AuthModal was not loaded");
  return <AuthModalComponent />;
}

beforeAll(async () => {
  // Resolved only after the env stubs above are in place, so baseUrl.ts can load.
  AuthModalComponent = (await import("./AuthModal")).AuthModal;

  if (!window.matchMedia) {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      }),
    });
  }
});

beforeEach(async () => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  mocks.post.mockReset();
  mocks.setView.mockReset();
  mocks.state.isOpen = true;
  mocks.state.view = "signup";
  mocks.state.settingsStatus = "ready";

  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);

  await act(async () => {
    root.render(renderModal());
  });
});

afterEach(async () => {
  await act(async () => {
    root.unmount();
  });
  container.remove();
});

function setInputValue(placeholder: string, value: string) {
  const input = container.querySelector<HTMLInputElement>(
    `input[placeholder="${placeholder}"]`
  );
  if (!input) throw new Error(`input not found: ${placeholder}`);

  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )!.set!;

  setter.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

async function fillSignupForm() {
  await act(async () => {
    setInputValue("Full Name", "Test Learner");
    setInputValue("Email address", "learner@example.com");
    setInputValue("Password", VALID_PASSWORD);
    setInputValue("Confirm Password", VALID_PASSWORD);
  });
}

async function submitForm() {
  const form = container.querySelector("form");
  if (!form) throw new Error("form not found");

  await act(async () => {
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
}

const submitButton = () =>
  container.querySelector<HTMLButtonElement>('form button[type="submit"]')!;

const isSpinning = () => Boolean(submitButton().querySelector(".animate-spin"));

const hasResendControl = () =>
  Array.from(container.querySelectorAll("button")).some((button) =>
    (button.textContent ?? "").includes("Resend confirmation code")
  );

describe("AuthModal Google entry point", () => {
  test("stays visible on the create-account screen", () => {
    expect(container.textContent).toContain("Create an Account");
    expect(container.textContent).toContain("Continue with Google");
  });

  test("stays visible on the login screen", async () => {
    mocks.state.view = "login";

    await act(async () => {
      root.render(renderModal());
    });

    expect(container.textContent).toContain("Welcome back");
    expect(container.textContent).toContain("Continue with Google");
  });
});

describe("signup failure handling", () => {
  test("clears the spinner and offers resend when the confirmation email fails", async () => {
    mocks.post.mockRejectedValue(
      axiosResponse(
        {
          message:
            "We could not send the confirmation email. Your account was created and is waiting for confirmation.",
          code: "EMAIL_DELIVERY_FAILED",
          email: "learner@example.com",
          emailSent: false,
          canResend: true,
        },
        503
      )
    );

    await fillSignupForm();
    await submitForm();

    // The button returns to its idle label instead of spinning forever.
    expect(isSpinning()).toBe(false);
    expect(submitButton().textContent).toContain("Create Account");
    expect(container.textContent).toContain("could not send the confirmation email");
    expect(hasResendControl()).toBe(true);
    // Recovery never re-posts account creation.
    expect(mocks.post).toHaveBeenCalledTimes(1);
    expect(mocks.post.mock.calls[0][0]).toContain("/auth/register");
  });

  test("a retried signup for a pending account moves the user to confirmation", async () => {
    mocks.post.mockRejectedValue(
      axiosResponse(
        {
          message: "An account with this email is already waiting for confirmation.",
          code: "ACCOUNT_EXISTS_PENDING",
          email: "learner@example.com",
          canResend: true,
        },
        409
      )
    );

    await fillSignupForm();
    await submitForm();

    expect(isSpinning()).toBe(false);
    expect(hasResendControl()).toBe(true);
    expect(mocks.setView).toHaveBeenCalledWith("verify_email");
  });

  test("a timed-out signup clears the spinner without retrying account creation", async () => {
    mocks.post.mockRejectedValue({ code: "ECONNABORTED", message: "timeout of 25000ms exceeded" });

    await fillSignupForm();
    await submitForm();

    expect(isSpinning()).toBe(false);
    expect(submitButton().textContent).toContain("Create Account");
    expect(container.textContent).toContain("timed out");
    expect(hasResendControl()).toBe(true);
    expect(mocks.post).toHaveBeenCalledTimes(1);
  });

  test("a network failure clears the spinner and keeps the form usable", async () => {
    mocks.post.mockRejectedValue({ code: "ERR_NETWORK", message: "Network Error" });

    await fillSignupForm();
    await submitForm();

    expect(isSpinning()).toBe(false);
    expect(container.textContent).toContain("could not reach the server");
    // Entered values are preserved so the user can recover.
    const emailInput = container.querySelector<HTMLInputElement>(
      'input[placeholder="Email address"]'
    )!;
    expect(emailInput.value).toBe("learner@example.com");
  });

  test("ignores a repeated submit while a request is in flight", async () => {
    let resolvePost: ((value: unknown) => void) | undefined;
    mocks.post.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolvePost = resolve;
        })
    );

    await fillSignupForm();
    await submitForm();
    await submitForm();

    expect(mocks.post).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolvePost?.({ data: { message: "Confirmation code sent.", verificationRequired: true } });
    });
  });

  test("a successful signup moves to confirmation and stops the spinner", async () => {
    mocks.post.mockResolvedValue({
      data: {
        message: "Confirmation code sent. Check your email to activate your account.",
        verificationRequired: true,
        emailSent: true,
      },
    });

    await fillSignupForm();
    await submitForm();

    expect(isSpinning()).toBe(false);
    expect(mocks.setView).toHaveBeenCalledWith("verify_email");
    expect(mocks.post.mock.calls[0][2]).toMatchObject({ timeout: expect.any(Number) });
  });
});

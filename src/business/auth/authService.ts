import { delay } from "../shared/delay";
import type { Session } from "../session/session";

/**
 * CarCat Business sign-in backend.
 *
 * The pages only talk to this interface. Right now it is a TEST stand-in: nothing is stored and no SMS is sent.
 * Any 9-digit number and password log in; the code 123456 always verifies, any other code counts as a wrong
 * attempt. Replace `authService` with the CarCat Business API client when it exists.
 */
export type Failure = { ok: false; error: string; restrictedUntil?: number };
export type Result = { ok: true } | Failure;
export type LoginResult = { ok: true; session: Session } | Failure;
export type AuthPurpose = "signup" | "reset";

export interface AuthService {
  /** Log in with phone (+994 and 9 digits) and password. */
  login(phone: string, password: string): Promise<LoginResult>;
  /** Send a 6-digit code by SMS. purpose tells the backend whether this is a new account or a reset. */
  sendCode(phone: string, purpose: AuthPurpose): Promise<Result>;
  /** Check the code. After too many wrong codes the backend answers with restrictedUntil (ms timestamp). */
  verifyCode(phone: string, code: string): Promise<Result>;
  /** Set the password after a verified code: creates the account (signup) or replaces the password (reset). */
  setPassword(phone: string, password: string, purpose: AuthPurpose): Promise<Result>;
}

export const TEST_MODE = true;
export const TEST_CODE = "123456";
const MAX_ATTEMPTS = 5;
const RESTRICT_MS = 10 * 60 * 1000;
const NETWORK_MS = 500;

function createMockAuthService(): AuthService {
  const fails = new Map<string, number>();
  const restricted = new Map<string, number>();
  const restriction = (phone: string): Failure | null => {
    const until = restricted.get(phone);
    return until && until > Date.now() ? { ok: false, error: "restricted", restrictedUntil: until } : null;
  };

  return {
    async login(phone) {
      await delay(NETWORK_MS);
      return { ok: true, session: { token: "test-session", phone } };
    },
    async sendCode(phone) {
      await delay(NETWORK_MS);
      return restriction(phone) ?? { ok: true };
    },
    async verifyCode(phone, code) {
      await delay(NETWORK_MS);
      const blocked = restriction(phone);
      if (blocked) return blocked;
      if (code === TEST_CODE) {
        fails.delete(phone);
        return { ok: true };
      }
      const attempts = (fails.get(phone) ?? 0) + 1;
      fails.set(phone, attempts);
      if (attempts < MAX_ATTEMPTS) return { ok: false, error: "That code is not right. Check the SMS and try again." };
      fails.delete(phone);
      const until = Date.now() + RESTRICT_MS;
      restricted.set(phone, until);
      return { ok: false, error: "restricted", restrictedUntil: until };
    },
    async setPassword() {
      await delay(NETWORK_MS);
      return { ok: true };
    },
  };
}

export const authService: AuthService = createMockAuthService();

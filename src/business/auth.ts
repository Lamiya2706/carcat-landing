/**
 * CarCat Business sign-in backend.
 *
 * The pages only talk to this interface. Right now it is a TEST stand-in: nothing is stored and no SMS is sent.
 * The code 123456 always works; any other code counts as a wrong attempt. Swap `businessAuth` for a real
 * implementation (Supabase phone auth, or the CarCat Business API) when it exists.
 */
export type Result = { ok: true } | { ok: false; error: string; restrictedUntil?: number };

export interface BusinessAuth {
  /** Log in with phone (+994 and 9 digits) and password. */
  login(phone: string, password: string): Promise<Result>;
  /** Send a 6-digit code by SMS. purpose tells the backend whether this is a new account or a reset. */
  sendCode(phone: string, purpose: "signup" | "reset"): Promise<Result>;
  /** Check the code. After too many wrong codes the backend answers with restrictedUntil (ms timestamp). */
  verifyCode(phone: string, code: string): Promise<Result>;
  /** Set the password after a verified code: creates the account (signup) or replaces the password (reset). */
  setPassword(phone: string, password: string, purpose: "signup" | "reset"): Promise<Result>;
}

export const TEST_MODE = true;
export const TEST_CODE = "123456";
const MAX_ATTEMPTS = 5;
const RESTRICT_MS = 10 * 60 * 1000;

const wait = (ms = 500) => new Promise((r) => setTimeout(r, ms));
const fails = new Map<string, number>();
const restricted = new Map<string, number>();

export const businessAuth: BusinessAuth = {
  async login() {
    await wait();
    return { ok: false, error: "Business accounts are not open yet." };
  },
  async sendCode(phone) {
    await wait();
    const until = restricted.get(phone);
    if (until && until > Date.now()) return { ok: false, error: "restricted", restrictedUntil: until };
    return { ok: true };
  },
  async verifyCode(phone, code) {
    await wait();
    const until = restricted.get(phone);
    if (until && until > Date.now()) return { ok: false, error: "restricted", restrictedUntil: until };
    if (code === TEST_CODE) {
      fails.delete(phone);
      return { ok: true };
    }
    const n = (fails.get(phone) || 0) + 1;
    fails.set(phone, n);
    if (n >= MAX_ATTEMPTS) {
      fails.delete(phone);
      const u = Date.now() + RESTRICT_MS;
      restricted.set(phone, u);
      return { ok: false, error: "restricted", restrictedUntil: u };
    }
    return { ok: false, error: "That code is not right. Check the SMS and try again." };
  },
  async setPassword() {
    await wait();
    return { ok: true };
  },
};

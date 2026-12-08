import avatar from "../../assets/business/avatar.webp";
import { delay } from "../shared/delay";

/** The person signed in to the business panel, shown in the header. */
export type Account = { name: string; avatarUrl?: string; unreadChats: number };

export interface AccountService {
  getAccount(): Promise<Account>;
}

/** TEST stand-in until the CarCat Business API is connected. */
export const mockAccountService: AccountService = {
  async getAccount() {
    await delay(150);
    return { name: "Elçin Salmanov", avatarUrl: avatar, unreadChats: 1 };
  },
};

export const accountService: AccountService = mockAccountService;

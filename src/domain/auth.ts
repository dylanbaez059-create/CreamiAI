import type { CreamiUser } from "@/domain/user";

export type AuthMode = "loading" | "local" | "cloud" | "signedOut";

export type AuthSessionState = {
  mode: AuthMode;
  profile: CreamiUser | null;
  email?: string;
  cloudUserId?: string;
  cloudConfigured: boolean;
  lastCheckedAt?: string;
  error?: string;
};

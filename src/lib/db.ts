import { neon } from "@neondatabase/serverless";
import { requireEnv } from "./config";

export const sql = neon(requireEnv("DATABASE_URL"));

export type Member = {
  id: string; // bigint comes back as string
  first_name: string;
  last_name: string;
  display_format: DisplayFormat;
  is_kid_adaptive: boolean;
  hidden: boolean;
  access_token: string;
  refresh_token: string;
  token_expires_at: string;
  last_synced_at: string | null;
  sync_error: string | null;
};

export type DisplayFormat = "full" | "initial_last" | "first_initial" | "first";

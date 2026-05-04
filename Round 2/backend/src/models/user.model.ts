export interface User {
  id: string;
  email: string;
  password_hash: string;
  reset_token: string | null;
  reset_token_expiry: Date | null;
  created_at: Date;
  updated_at: Date;
}

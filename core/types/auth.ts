export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  // ...rest of the fields your API returns (also add them to authUserSchema)
}

// The user stored in the session cookie and sent to the browser (no token)
export type SessionUser = Omit<AuthUser, 'id'> & { id: string };

export interface LoginResponse {
  status: boolean;
  message: string;
  data: { user: AuthUser; token: string } | null;
}

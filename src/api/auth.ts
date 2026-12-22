import { ot360Request } from './ot360';

/** POST v1/authentication/login — `UserController.login` (OneTeam360.Authentication). */
const LOGIN = 'v1/authentication/login';

/** The fields of the login response the onboarder uses. */
interface LoginResponse {
  token: string;
  user: {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
}

export interface Session {
  token: string;
  user: { platformId: number; firstName: string; lastName: string; email: string };
}

/** Signs in with email and password, as the OT360 app does. Rejects with the backend's message. */
export async function login(email: string, password: string): Promise<Session> {
  const data = await ot360Request<LoginResponse>(LOGIN, { method: 'POST', body: { email, password } });
  return {
    token: data.token,
    user: {
      platformId: data.user.user_id,
      firstName: data.user.first_name,
      lastName: data.user.last_name,
      email: data.user.email,
    },
  };
}

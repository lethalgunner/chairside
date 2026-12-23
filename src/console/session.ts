import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { CONSOLE_MAX_MS, operatorFromToken } from './auth';
import type { Operator } from './log';

export const CONSOLE_COOKIE = 'cs_console';

export async function setConsoleCookie(token: string): Promise<void> {
  (await cookies()).set(CONSOLE_COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production' && process.env.INSECURE_COOKIES !== '1',
    path: '/',
    maxAge: CONSOLE_MAX_MS / 1000,
  });
}

export async function consoleToken(): Promise<string | undefined> {
  return (await cookies()).get(CONSOLE_COOKIE)?.value;
}

export async function getOperator(): Promise<Operator | null> {
  return operatorFromToken(await consoleToken());
}

/** First line of every console page and action. */
export async function requireOperator(): Promise<Operator> {
  const op = await getOperator();
  if (!op) redirect('/console/login');
  return op;
}

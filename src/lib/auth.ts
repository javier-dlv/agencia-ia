export const SESSION_COOKIE = "aios_session";

/** Token de sesión derivado de APP_PASSWORD (cambiarla cierra las sesiones). */
export async function sessionToken(password: string): Promise<string> {
  const data = new TextEncoder().encode(`agencia-ia-os:${password}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function authEnabled(): boolean {
  return Boolean(process.env.APP_PASSWORD);
}

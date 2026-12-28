const NOT_USER = /^(p|reel|reels|tv|explore|stories|accounts|about|legal|developer|direct|share|sharer|instagram|wix|wordpress|elementor|godaddy|shopify|tiendanube)$/i;

/** "@usuario", "usuario" o un link de Instagram → "usuario". Vacío si no es un perfil. */
export function igUser(value: string): string {
  const v = value.trim();
  const fromUrl = v.match(/instagram\.com\/(?:_u\/|stories\/)?@?([a-z0-9._]+)/i)?.[1];
  const user = (fromUrl ?? (/[/:\s]/.test(v) ? "" : v.replace(/^@/, ""))).replace(/\.+$/, "").toLowerCase();
  return /^[a-z0-9._]{2,30}$/.test(user) && !NOT_USER.test(user) ? user : "";
}

export const igProfile = (user: string) => `https://www.instagram.com/${user}/`;
/** Abre directo el chat con esa cuenta. */
export const igChat = (user: string) => `https://ig.me/m/${user}`;

/** Instagram que un negocio publica en su propia web (el que más se repite). */
export function findInstagram(html: string): string {
  const count = new Map<string, number>();
  for (const m of html.replace(/\\\//g, "/").matchAll(/instagram\.com\/(?:_u\/)?@?[a-z0-9._]+/gi)) {
    const u = igUser(m[0]);
    if (u) count.set(u, (count.get(u) ?? 0) + 1);
  }
  const top = [...count].sort((a, b) => b[1] - a[1])[0];
  return top ? igProfile(top[0]) : "";
}

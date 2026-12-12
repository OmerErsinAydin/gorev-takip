// Kullanıcı adı <-> dahili auth e-postası dönüşümünün TEK kaynağı.
// Giriş formu, sunucu eylemleri ve kurulum dokümanı bu kuralı kullanır.
// NEXT_PUBLIC_* değişkenleri derleme sırasında gömüldüğü için tam adıyla okunmalıdır.
export const AUTH_EMAIL_DOMAIN = process.env.NEXT_PUBLIC_AUTH_EMAIL_DOMAIN || "app.local";

export const USERNAME_PATTERN = /^[a-z0-9._-]{3,30}$/;
export const MIN_PASSWORD_LENGTH = 8;

export function normalizeUsername(username: string) {
  return username.trim().toLowerCase();
}

export function isValidUsername(username: string) {
  return USERNAME_PATTERN.test(normalizeUsername(username));
}

export function isValidPassword(password: string) {
  return password.length >= MIN_PASSWORD_LENGTH;
}

export function usernameToEmail(username: string) {
  return `${normalizeUsername(username)}@${AUTH_EMAIL_DOMAIN}`;
}

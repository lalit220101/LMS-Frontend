import { CookieName } from '@/enums/cookieName.enum';
import type { CookieNameKey } from '@/enums/cookieName.enum';

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

const encryptKey = async (tokenValue: string): Promise<string> => {
  const tokenArray = textEncoder.encode(tokenValue).join(",");
  return btoa(tokenArray);
};

export const decryptKey = async (eTokenValue: string) => {
  const tokenParsed = atob(eTokenValue);
  const tokenArray = tokenParsed.split(",");
  return textDecoder.decode(Uint8Array.from(tokenArray as Iterable<number>));
};

export const setAuthCookie = async (
  tokenKey: CookieNameKey,
  tokenValue: string
) => {
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + 7); // 7 days from now

  const encryptedToken = await encryptKey(tokenValue);
  const cookieValue = `${CookieName[tokenKey]}=${encryptedToken}; expires=${expiryDate.toUTCString()}; path=/; SameSite=Lax`;

  document.cookie = cookieValue;
};

export const getAuthCookie = async (tokenKey: CookieNameKey): Promise<string | null> => {
  const cookies = document.cookie.split(';');
  const cookieName = CookieName[tokenKey];

  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === cookieName && value) {
      return decryptKey(value);
    }
  }

  return null;
};

export const removeAuthCookie = async (tokenKey: CookieNameKey) => {
  const cookieName = CookieName[tokenKey];
  document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

export const clearAuthCookies = async () => {
  await removeAuthCookie("AUTH_TOKEN");
  await removeAuthCookie("AUTH_CUSTID");
  await removeAuthCookie("AUTH_INFO");
};
import { CookieName } from '@/enums/cookieName.enum';
import type { CookieNameKey } from '@/enums/cookieName.enum';

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export const encryptKey = async (tokenValue: string): Promise<string> => {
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
  const cookieName = CookieName[tokenKey];
  // document.cookie returns a '; ' separated list where each cookie is "name=value"
  // cookie values may contain '=' characters (base64 padding) so split on the first '=' only
  const cookies = document.cookie ? document.cookie.split('; ') : [];

  for (const cookie of cookies) {
    if (!cookie) continue;
    if (cookie.startsWith(cookieName + '=')) {
      const value = cookie.substring(cookieName.length + 1);
      try {
        return await decryptKey(value);
      } catch (err) {
        // If decryption fails, continue searching or return null
        console.error('Failed to decrypt auth cookie', cookieName, err);
        return null;
      }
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
  await removeAuthCookie("AUTH_SOURCE");
  await removeAuthCookie("UNIVERSITY_CONTEXT");
};
export const CookieName = {
  AUTH_TOKEN: "at",
  AUTH_CUSTID: "aci",
  AUTH_INFO: "ai",
} as const;

export type CookieNameKey = keyof typeof CookieName;
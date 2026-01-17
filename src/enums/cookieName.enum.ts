export const CookieName = {
  AUTH_TOKEN: "at",
  AUTH_CUSTID: "aci",
  AUTH_INFO: "ai",
  AUTH_SOURCE: "as",
  UNIVERSITY_CONTEXT: "uc",
} as const;

export type CookieNameKey = keyof typeof CookieName;
import type { Configuration } from "@azure/msal-browser";

export const msalConfig: Configuration = {
  auth: {
    clientId: import.meta.env.VITE_SPA_CLIENT_ID,
    authority: `https://${import.meta.env.VITE_TENANT_SUBDOMAIN}.ciamlogin.com/${import.meta.env.VITE_TENANT_ID}`,
    knownAuthorities: [`${import.meta.env.VITE_TENANT_SUBDOMAIN}.ciamlogin.com`],
    redirectUri: window.location.origin,
  },
  cache: { cacheLocation: "sessionStorage" },
};

export const apiScopes: string[] = [
  `api://${import.meta.env.VITE_API_CLIENT_ID}/access_as_user`,
];
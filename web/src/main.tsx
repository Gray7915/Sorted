import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { PublicClientApplication, InteractionType } from "@azure/msal-browser";
import { MsalProvider, MsalAuthenticationTemplate } from "@azure/msal-react";
import { msalConfig, apiScopes } from "./auth/authConfig.ts";
import './index.css'
import App from './App.tsx'

const msalInstance = new PublicClientApplication(msalConfig);

async function start() {
  try {
    await msalInstance.initialize();
    const result = await msalInstance.handleRedirectPromise();

    // Use the account that just signed in, or restore an existing one
    const account = result?.account ?? msalInstance.getAllAccounts()[0];
    if (account) msalInstance.setActiveAccount(account);
  } catch (e) {
    console.error("MSAL init failed:", e);
  }

  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <MsalProvider instance={msalInstance}>
        <MsalAuthenticationTemplate
          interactionType={InteractionType.Redirect}
          authenticationRequest={{ scopes: apiScopes }}
        >
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </MsalAuthenticationTemplate>
      </MsalProvider>
    </StrictMode>
  );
}

start();
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { PublicClientApplication } from "@azure/msal-browser";
import { MsalProvider } from "@azure/msal-react";
import { msalConfig } from "./authConfig";
import './index.css'
import App from './App.tsx'
import { Inbox } from './App.tsx';

const msalInstance = new PublicClientApplication(msalConfig);

async function start() {
  console.log("authority:", msalConfig.auth.authority);
  console.log("known:", msalConfig.auth.knownAuthorities);
  console.log("client:", msalConfig.auth.clientId);
  try {
    await msalInstance.initialize();
    await msalInstance.handleRedirectPromise();
  } catch (e) {
    console.error("MSAL init failed:", e);
  }

  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <MsalProvider instance={msalInstance}>
        <BrowserRouter>
          <App/>
        </BrowserRouter>
      </MsalProvider>
    </StrictMode>
  );
}

start();
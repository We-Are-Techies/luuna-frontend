"use client";

import { AuthInitializer } from "@/components/admin/AuthInitializer";

import { ReduxProvider } from "./redux-provider";
import { ToastProvider } from "./toast-provider";

type AppProvidersProps = Readonly<{
  children: React.ReactNode;
}>;

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ReduxProvider>
      <AuthInitializer />
      <ToastProvider>{children}</ToastProvider>
    </ReduxProvider>
  );
}

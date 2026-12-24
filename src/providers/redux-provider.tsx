"use client";

import { useState } from "react";
import { Provider } from "react-redux";

import { makeStore } from "@/redux/store";

type ReduxProviderProps = Readonly<{
  children: React.ReactNode;
}>;

export function ReduxProvider({ children }: ReduxProviderProps) {
  const [store] = useState(makeStore);
  return <Provider store={store}>{children}</Provider>;
}

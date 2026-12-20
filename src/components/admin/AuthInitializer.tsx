"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { clearAuth, setUser } from "@/redux/slices/auth-slice";
import {
  refreshSession,
  sessionStarted,
  watchSession,
} from "@/services/session";

export function AuthInitializer() {
  const dispatch = useAppDispatch();
  const path = usePathname();
  const previous = useRef(path);
  const admin = path.startsWith("/admin");
  useEffect(() => {
    if (previous.current === "/login" && path !== "/login") sessionStarted();
    previous.current = path;
  }, [path]);
  const user = useAppSelector((state) => state.auth.user);
  useEffect(
    () =>
      watchSession((fresh) => {
        if (fresh) dispatch(setUser(fresh));
        else {
          dispatch(clearAuth());
          const { pathname, search } = window.location;
          if (
            /^\/(admin|profile)(\/|$)/.test(pathname) &&
            pathname !== "/profile/wishlist"
          ) {
            window.location.replace(
              "/login?expired=1&redirect=" +
                encodeURIComponent(pathname + search),
            );
          }
        }
      }),
    [dispatch],
  );
  useEffect(() => {
    if (admin && !user) void refreshSession().catch(() => undefined);
  }, [admin, user]);
  return null;
}

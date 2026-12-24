"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function LoginOfferBar() {
  const pathname = usePathname();
  const [guestPath, setGuestPath] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/session", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(
            `Session check failed with status ${response.status}`,
          );
        }
        const session: { remainingMs: number; renewable: boolean } =
          await response.json();
        if (!controller.signal.aborted) {
          setGuestPath(
            session.remainingMs > 0 || session.renewable ? null : pathname,
          );
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.error("Failed to check login session", error);
          setGuestPath(null);
        }
      });
    return () => controller.abort();
  }, [pathname]);

  if (guestPath !== pathname) return null;

  return (
    <div className="relative z-50 w-full border-b border-gray-100 bg-white px-3 py-1 text-gray-900">
      <div className="mx-auto flex max-w-7xl flex-row flex-wrap items-center justify-center gap-x-2 text-center text-[10px] font-medium leading-4 sm:text-xs">
        <span className="tracking-wide">
          Log in & Unlock Your Exclusive Offer! -{" "}
          <span className="font-bold text-gray-900">10% OFF</span>
        </span>
        <Link
          href="/login"
          className="inline-flex items-center justify-center font-bold underline decoration-gray-400 underline-offset-2 transition-all duration-200 hover:decoration-gray-900"
        >
          Login Now
        </Link>
      </div>
    </div>
  );
}

export default LoginOfferBar;

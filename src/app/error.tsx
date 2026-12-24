"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";

const ErrorPage = dynamic(
  () => import("@/components/common/ErrorPage/ErrorPage"),
  { ssr: false },
);

type ErrorBoundaryProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalErrorPage({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    // Log unexpected client/server runtime error
    console.error("Luuna App Runtime Error:", error);
  }, [error]);

  return (
    <ErrorPage
      statusCode={500}
      heading="Oops! Something Went Wrong"
      description="Something unexpected happened. Please try again."
      reset={reset}
    />
  );
}

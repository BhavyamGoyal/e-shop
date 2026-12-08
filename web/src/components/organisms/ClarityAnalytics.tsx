"use client";

import Clarity from "@microsoft/clarity";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const CLARITY_PROJECT_ID = "ytlyyasx6s";

export function ClarityAnalytics(): null {
  const pathname: string | null = usePathname();

  useEffect((): void => {
    Clarity.init(CLARITY_PROJECT_ID);
  }, []);

  useEffect((): void => {
    fetch("/api/me")
      .then((response: Response) => response.json())
      .then(({ data, userId }: { data: { email: string } | null; userId: string | null }): void => {
        if (data && userId) Clarity.identify(data.email, undefined, undefined, userId);
      })
      .catch((): void => undefined);
  }, [pathname]);

  return null;
}

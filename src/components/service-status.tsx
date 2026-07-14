"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/src/lib/api";

type ServiceState = "checking" | "online" | "offline";

const labels: Record<ServiceState, string> = {
  checking: "Checking service",
  online: "Service online",
  offline: "Service unavailable",
};

export function ServiceStatus() {
  const [state, setState] = useState<ServiceState>("checking");

  const checkService = useCallback(async () => {
    setState("checking");
    try {
      const [health, keepAlive] = await Promise.all([
        api.health(),
        api.keepAlive(),
      ]);
      setState(
        health.status === "UP" && keepAlive.status === "UP"
          ? "online"
          : "offline",
      );
    } catch {
      setState("offline");
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void checkService(), 0);
    return () => window.clearTimeout(timer);
  }, [checkService]);

  return (
    <button
      type="button"
      className={`service-status service-status-${state}`}
      onClick={() => void checkService()}
      disabled={state === "checking"}
      aria-label={`${labels[state]}${state === "offline" ? ". Try again" : ""}`}
      title={state === "offline" ? "Click to check again" : labels[state]}
    >
      <span className="service-status-dot" aria-hidden="true" />
      <span className="service-status-label">{labels[state]}</span>
    </button>
  );
}

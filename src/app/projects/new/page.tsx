"use client";

import { useEffect, useState } from "react";

import OnlineCreateProject from "./OnlineCreateProject";
import OfflineCreateProject from "./offlineCreateProject";

export default function CreateProjectPage() {
  const [isOffline, setIsOffline] =
    useState(false);

  const [mounted, setMounted] =
    useState(false);

  useEffect(() => {
    setMounted(true);

    const updateStatus = () => {
      console.log(
        "Internet status:",
        navigator.onLine
          ? "ONLINE"
          : "OFFLINE"
      );
      console.log(navigator)

      setIsOffline(!navigator.onLine);
    };

    updateStatus();

    window.addEventListener(
      "online",
      updateStatus
    );

    window.addEventListener(
      "offline",
      updateStatus
    );

    return () => {
      window.removeEventListener(
        "online",
        updateStatus
      );

      window.removeEventListener(
        "offline",
        updateStatus
      );
    };
  }, []);

  if (!mounted) {
    return (
      <div className="p-8 text-center font-bold uppercase tracking-widest">
        Loading...
      </div>
    );
  }

  return (
    <>
      {isOffline && (
        <div className="fixed top-0 left-0 w-full bg-red-600 text-white text-center p-4 font-bold uppercase tracking-widest z-50 shadow-lg">
          No Internet Connection
        </div>
      )}

      {isOffline ? (
        <OfflineCreateProject />
      ) : (
        <OnlineCreateProject />
      )}
    </>
  );
}
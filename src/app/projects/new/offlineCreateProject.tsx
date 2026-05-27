"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function OfflineCreateProject() {
  useEffect(() => {
    const now = Date.now();

    const newProject = {
      title: "Test Project",
      createdAt: now,
    };

    // Get existing project
    const existingProject = localStorage.getItem("offline-project");

    if (existingProject) {
      const parsed = JSON.parse(existingProject);

      // Prevent duplicate save with same timestamp
      if (parsed.createdAt === now) {
        console.log("Duplicate detected. Not saving.");
        return;
      }
    }

    console.log("Saving project...");

    localStorage.setItem("offline-project", JSON.stringify(newProject));
  }, []);

  console.log("OFFLINE COMPONENT RENDERED");

  return (
    <div className="max-w-2xl mx-auto mt-20 border-2 border-red-600 p-8 bg-white shadow-[8px_8px_0px_0px_rgba(220,38,38,1)]">
      <div className="flex justify-between items-center mb-8 border-b-2 border-red-600 pb-4">
        <h2 className="text-3xl font-black uppercase tracking-tighter text-red-600">
          Offline Mode
        </h2>

        <Link
          href="/"
          className="text-sm font-bold uppercase tracking-wider hover:underline"
        >
          Back
        </Link>
      </div>

      <div className="space-y-4">
        <div className="bg-red-100 border-2 border-red-600 p-4 font-bold uppercase tracking-widest">
          No Internet Connection
        </div>

        <p className="font-medium">
          Clerk authentication is disabled while offline.
        </p>

        <p className="font-medium">
          Next step: save projects locally using localStorage and sync later.
        </p>
      </div>
    </div>
  );
}

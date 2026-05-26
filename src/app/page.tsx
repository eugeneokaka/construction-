"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";

export default function Home() {
  const { isSignedIn } = useUser();
  const projects = useQuery(api.projects.getProjects);

  if (!isSignedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <h2 className="text-3xl font-black uppercase mb-4 tracking-tighter">Welcome to Firm OS</h2>
        <p className="text-gray-500 mb-8 max-w-md text-center">
          Sign in to access projects, sites, and materials. Designed for extreme durability and offline resilience.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end border-b-2 border-black pb-4">
        <h2 className="text-4xl font-black uppercase tracking-tighter">Projects</h2>
        <Link
          href="/projects/new"
          className="bg-black text-white px-6 py-3 font-bold uppercase tracking-wide hover:bg-gray-800 transition-colors"
        >
          + Create Project
        </Link>
      </div>

      {projects === undefined ? (
        <div className="text-center py-12 font-bold uppercase tracking-widest text-gray-400">Loading...</div>
      ) : projects.length === 0 ? (
        <div className="text-center py-24 border-2 border-dashed border-black">
          <p className="font-bold uppercase tracking-widest mb-4">No Projects Found</p>
          <Link
            href="/projects/new"
            className="border-2 border-black px-6 py-2 font-bold uppercase tracking-wide hover:bg-black hover:text-white transition-colors"
          >
            Create Your First Project
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Link
              key={project._id}
              href={`/projects/${project._id}`}
              className="block border-2 border-black p-6 hover:-translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all bg-white"
            >
              <h3 className="text-xl font-bold uppercase tracking-tight mb-2 truncate">{project.name}</h3>
              <p className="text-sm font-medium mb-4">{project.description || "No description provided."}</p>
              <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider">
                <span className="bg-black text-white px-2 py-1">{project.status}</span>
                <span className="text-gray-500">
                  {new Date(project.createdAt).toLocaleDateString()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

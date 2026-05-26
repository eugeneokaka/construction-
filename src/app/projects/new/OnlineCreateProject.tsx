"use client";

import { useState } from "react";

import { useMutation } from "convex/react";

import { api } from "../../../../convex/_generated/api";

import { useRouter } from "next/navigation";

import { useUser } from "@clerk/nextjs";

import Link from "next/link";

export default function OnlineCreateProject() {
    const router = useRouter();

    const {
        isLoaded,
        isSignedIn,
        user,
    } = useUser();

    const createProject = useMutation(
        api.projects.createProject
    );

    const [name, setName] = useState("");

    const [description, setDescription] =
        useState("");

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    console.log(
        "ONLINE COMPONENT RENDERED"
    );

    if (!isLoaded) {
        return (
            <div className="p-8 text-center font-bold uppercase tracking-widest">
                Loading Authentication...
            </div>
        );
    }

    if (!isSignedIn) {
        return (
            <div className="p-8 text-center font-bold uppercase tracking-widest">
                Please sign in first.
            </div>
        );
    }

    const handleSubmit = async (
        e: React.FormEvent
    ) => {
        e.preventDefault();

        setIsSubmitting(true);

        try {
            await createProject({
                name,
                description,
                status: "active",
                clerkId: user.id,
            });

            console.log(
                "PROJECT CREATED"
            );

            router.push("/");
        } catch (error) {
            console.error(
                "CREATE PROJECT ERROR:",
                error
            );

            alert(
                "Failed to create project"
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto mt-12 border-2 border-black p-8 bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex justify-between items-center mb-8 border-b-2 border-black pb-4">
                <h2 className="text-3xl font-black uppercase tracking-tighter">
                    New Project
                </h2>

                <Link
                    href="/"
                    className="text-sm font-bold uppercase tracking-wider hover:underline"
                >
                    Cancel
                </Link>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-6"
            >
                <div>
                    <label className="block text-sm font-bold uppercase tracking-widest mb-2">
                        Project Name
                    </label>

                    <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) =>
                            setName(e.target.value)
                        }
                        className="w-full border-2 border-black p-3 font-medium bg-white"
                        placeholder="e.g. Machakos Tower"
                    />
                </div>

                <div>
                    <label className="block text-sm font-bold uppercase tracking-widest mb-2">
                        Description
                    </label>

                    <textarea
                        rows={4}
                        value={description}
                        onChange={(e) =>
                            setDescription(
                                e.target.value
                            )
                        }
                        className="w-full border-2 border-black p-3 font-medium bg-white"
                        placeholder="Enter project details..."
                    />
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-black text-white p-4 font-bold uppercase tracking-widest disabled:opacity-50"
                >
                    {isSubmitting
                        ? "Creating..."
                        : "Create Project"}
                </button>
            </form>
        </div>
    );
}
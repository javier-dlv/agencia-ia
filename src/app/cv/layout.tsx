import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await prisma.profile.findUnique({ where: { id: "main" } });
  if (!profile) return { title: "Portfolio" };
  return {
    title: `${profile.name} · ${profile.headline}`,
    description: profile.bio || profile.headline,
    openGraph: { title: profile.name, description: profile.headline, images: profile.photoUrl ? [profile.photoUrl] : [] },
  };
}

export default function CvLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-background">{children}</div>;
}

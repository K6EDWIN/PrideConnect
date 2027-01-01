"use client";

import { useSession } from "next-auth/react";
import { FirstScreen } from "@/components/home/FirstScreen";
import { SiteFooter } from "@/components/home/SiteFooter";
import { SiteHeader } from "@/components/home/SiteHeader";
import "./landing-page.css";

export default function Home() {
  const { data: session } = useSession();
  const portalHref = session?.user?.role === "ADMIN" ? "/admin" : "/recommendations";
  const signedIn = Boolean(session?.user);

  return (
    <div className="x duply-page">
      <SiteHeader signedIn={signedIn} portalHref={portalHref} />
      <FirstScreen primaryHref={signedIn ? portalHref : "/register"} primaryLabel={signedIn ? "Open your workspace" : "Find your people"} />
      <SiteFooter signedIn={signedIn} portalHref={portalHref} />
    </div>
  );
}

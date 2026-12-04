"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

export default function NewCaseStudyLink({ children, className }: { children: ReactNode; className: string }) {
  const router = useRouter();
  return <Link href="/admin/case-studies/new" className={className} onClick={event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    router.push(`/admin/case-studies/new?form=${crypto.randomUUID()}`);
  }}>{children}</Link>;
}

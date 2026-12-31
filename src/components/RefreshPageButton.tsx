"use client";

import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export default function RefreshPageButton({ label = "TRY AGAIN" }: { label?: string }) {
  const router = useRouter();
  return (
    <button type="button" className="btn btn--volt" onClick={() => router.refresh()}>
      <RefreshCw size={14} aria-hidden="true" />
      {label}
    </button>
  );
}

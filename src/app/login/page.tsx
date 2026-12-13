import { Suspense } from "react";
import FormPageSkeleton from "@/components/FormPageSkeleton";
import LoginContent from "./LoginContent";

export default function LoginPage() {
  return (
    <Suspense fallback={<FormPageSkeleton />}>
      <LoginContent />
    </Suspense>
  );
}

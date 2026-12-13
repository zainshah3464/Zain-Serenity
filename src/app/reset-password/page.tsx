import { Suspense } from "react";
import FormPageSkeleton from "@/components/FormPageSkeleton";
import ResetPasswordContent from "./ResetPasswordContent";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<FormPageSkeleton />}>
      <ResetPasswordContent />
    </Suspense>
  );
}

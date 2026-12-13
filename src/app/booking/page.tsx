import { Suspense } from "react";
import FormPageSkeleton from "@/components/FormPageSkeleton";
import BookingContent from "./BookingContent";

export default function BookingPage() {
  return (
    <Suspense fallback={<FormPageSkeleton />}>
      <BookingContent />
    </Suspense>
  );
}

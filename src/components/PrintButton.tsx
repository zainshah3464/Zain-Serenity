"use client";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="still-voucher-print" aria-label="Print or save reservation voucher"
    >
      Download / Print voucher
    </button>
  );
}

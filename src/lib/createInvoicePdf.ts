function clean(value: unknown) {
  return String(value ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7e]/g, "?").slice(0, 150);
}
function escapePdf(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/** Minimal one-page PDF generator using built-in PDF Type 1 Helvetica fonts. */
export function createInvoicePdf(input: {
  invoiceNumber: string; property: string; address: string; guest: string; email: string;
  room: string; checkIn: string; checkOut: string; guests: number; status: string;
  currency: string; subtotal: number; tax: number; total: number; paid: number; refunded: number;
  createdAt: string; specialRequests?: string;
}) {
  const currency = clean(input.currency || "USD");
  const money = (value: number) => currency + " " + Number(value || 0).toFixed(2);
  const lines = [
    "ZAIN'S SERENITY | RESERVATION INVOICE",
    "Invoice: " + input.invoiceNumber,
    "Issued: " + clean(input.createdAt),
    "",
    clean(input.property),
    clean(input.address),
    "",
    "BILL TO",
    clean(input.guest) + " | " + clean(input.email),
    "",
    "RESERVATION DETAILS",
    "Room: " + clean(input.room),
    "Check-in: " + clean(input.checkIn) + " | Check-out: " + clean(input.checkOut),
    "Guests: " + input.guests + " | Booking status: " + clean(input.status),
    "Booking reference: " + input.invoiceNumber,
    "",
    "FINANCIAL SUMMARY",
    "Subtotal: " + money(input.subtotal),
    "Tax: " + money(input.tax),
    "Total due: " + money(input.total),
    "Payments recorded: " + money(input.paid),
    "Refunds recorded: " + money(input.refunded),
    "Outstanding balance: " + money(Math.max(0, input.total - input.paid + input.refunded)),
    "",
    "Special requests: " + clean(input.specialRequests || "None"),
    "",
    "Payment note: This document records reservation charges and manually recorded payment entries.",
    "It is not proof of external payment settlement unless a corresponding receipt is provided.",
    "This template does not initiate card charges or transfer/refund money.",
    "",
    "Thank you for choosing " + clean(input.property) + ".",
    "Built with care by Ceylivo Studio | ceylivo.com",
  ];
  const commands = ["BT", "/F1 17 Tf", "50 790 Td", "(" + escapePdf(lines[0]) + ") Tj", "/F1 9 Tf"];
  for (let index = 1; index < lines.length; index += 1) {
    commands.push("0 -21 Td");
    commands.push("(" + escapePdf(lines[index]) + ") Tj");
  }
  commands.push("ET");
  const stream = commands.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let index = 0; index < objects.length; index += 1) {
    offsets.push(pdf.length);
    pdf += (index + 1) + " 0 obj\n" + objects[index] + "\nendobj\n";
  }
  const xrefOffset = pdf.length;
  pdf += "xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n";
  for (let index = 1; index < offsets.length; index += 1) pdf += String(offsets[index]).padStart(10, "0") + " 00000 n \n";
  pdf += "trailer\n<< /Size " + (objects.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF";
  return new TextEncoder().encode(pdf);
}

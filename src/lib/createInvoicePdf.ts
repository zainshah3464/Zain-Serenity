type InvoiceAddOn = {
  name: string;
  quantity: number;
  price: number;
  total: number;
  pricingType?: string;
};

type InvoiceTransaction = {
  type: "payment" | "refund";
  amount: number;
  method: string;
  reference?: string;
  recordedAt: string;
};

type InvoiceInput = {
  invoiceNumber: string;
  bookingReference: string;
  property: string;
  address: string;
  guest: string;
  email: string;
  room: string;
  checkIn: string;
  checkOut: string;
  nights?: number;
  guests: number;
  status: string;
  currency: string;
  roomSubtotal: number;
  addOns?: InvoiceAddOn[];
  subtotal: number;
  tax: number;
  taxRate?: number;
  total: number;
  paid: number;
  refunded: number;
  paymentStatus?: string;
  transactions?: InvoiceTransaction[];
  createdAt: string;
  specialRequests?: string;
};

type PdfColor = readonly [number, number, number];

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const COLORS = {
  forest: [23, 33, 27] as PdfColor,
  paper: [241, 239, 230] as PdfColor,
  soft: [251, 250, 245] as PdfColor,
  mutedPaper: [232, 231, 220] as PdfColor,
  citron: [217, 251, 98] as PdfColor,
  coral: [228, 122, 95] as PdfColor,
  ink: [23, 33, 27] as PdfColor,
  muted: [88, 99, 90] as PdfColor,
  line: [217, 222, 211] as PdfColor,
};

function clean(value: unknown, maxLength = 420): string {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7e]/g, "?")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, maxLength);
}
function escapePdf(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
function color(value: PdfColor): string {
  return value.map(function(part) { return (part / 255).toFixed(4); }).join(" ");
}
function number(value: number): string {
  return Number(value.toFixed(3)).toString();
}
function safeAmount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}
function money(value: number, currency: string): string {
  const safeCurrency = /^[A-Z]{3}$/.test(currency) ? currency : "USD";
  try {
    const formatted = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: safeCurrency,
      currencyDisplay: "code",
    }).format(safeAmount(value));
    return clean(formatted.replace(/\u00a0/g, " "));
  } catch {
    return clean(safeCurrency + " " + safeAmount(value).toFixed(2));
  }
}
function wrapText(value: unknown, maxCharacters: number): string[] {
  const source = clean(value, 1800);
  if (!source) return [];
  const words = source.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if ((current + " " + word).length <= maxCharacters) {
      current += " " + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/** Creates a structured, vector-based A4 reservation invoice using built-in Helvetica fonts. */
export function createInvoicePdf(input: InvoiceInput): Uint8Array {
  const currency = clean(input.currency || "USD", 3) || "USD";
  const stayNights = Math.max(1, Number.isFinite(input.nights) ? Number(input.nights) : 1);
  const addOns = (input.addOns || []).filter(function(item) {
    return Number.isFinite(item.total) && item.total >= 0;
  });
  const transactions = (input.transactions || []).filter(function(item) {
    return (item.type === "payment" || item.type === "refund") && Number.isFinite(item.amount) && item.amount > 0;
  });
  const amountDue = safeAmount(input.total);
  const amountPaid = safeAmount(input.paid);
  const refunded = safeAmount(input.refunded);
  const balance = Math.max(0, amountDue - amountPaid + refunded);
  const pages: string[][] = [];
  let commands: string[] = [];
  let y = 0;
  let pageNumber = 0;

  function fillRect(x: number, top: number, width: number, height: number, fill: PdfColor): void {
    const bottom = PAGE_HEIGHT - top - height;
    commands.push("q " + color(fill) + " rg " + number(x) + " " + number(bottom) + " " + number(width) + " " + number(height) + " re f Q");
  }
  function rule(x1: number, top: number, x2: number, stroke: PdfColor, width = 0.7): void {
    const py = PAGE_HEIGHT - top;
    commands.push("q " + color(stroke) + " RG " + number(width) + " w " + number(x1) + " " + number(py) + " m " + number(x2) + " " + number(py) + " l S Q");
  }
  function drawText(x: number, top: number, value: unknown, size: number, font: "F1" | "F2" = "F1", fill: PdfColor = COLORS.ink): void {
    const safe = clean(value, 420);
    if (!safe) return;
    const baseline = PAGE_HEIGHT - top - size;
    commands.push("q " + color(fill) + " rg BT /" + font + " " + number(size) + " Tf 1 0 0 1 " + number(x) + " " + number(baseline) + " Tm (" + escapePdf(safe) + ") Tj ET Q");
  }
  function paragraph(x: number, top: number, value: unknown, maxCharacters: number, size = 9, lineHeight = 14, fill: PdfColor = COLORS.muted): number {
    const lines = wrapText(value, maxCharacters);
    for (const line of lines) {
      if (top + lineHeight > 782) {
        finishPage();
        startPage(true);
        top = y;
      }
      drawText(x, top, line, size, "F1", fill);
      top += lineHeight;
    }
    return top;
  }
  function drawLabel(x: number, top: number, value: string): void {
    drawText(x, top, value.toUpperCase(), 7, "F2", COLORS.muted);
  }
  function startPage(continuation = false): void {
    pageNumber += 1;
    commands = [];
    fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, COLORS.soft);
    if (!continuation) {
      fillRect(0, 0, PAGE_WIDTH, 154, COLORS.forest);
      fillRect(0, 151, PAGE_WIDTH, 3, COLORS.citron);
      drawText(42, 28, "STILL / SOLA", 9, "F2", COLORS.citron);
      drawText(42, 55, input.property || "Property reservation", 23, "F2", COLORS.paper);
      paragraph(42, 87, input.address, 68, 8, 12, [203, 211, 202]);
      drawText(42, 119, "RESERVATION INVOICE", 8, "F2", COLORS.paper);
      drawText(42, 133, "GUEST DOCUMENT  /  A4", 6.5, "F1", [168, 178, 164]);
      drawText(414, 119, "INVOICE", 7, "F2", COLORS.citron);
      drawText(414, 132, input.invoiceNumber, 8, "F2", COLORS.paper);
      y = 181;
    } else {
      fillRect(0, 0, PAGE_WIDTH, 50, COLORS.forest);
      fillRect(0, 48, PAGE_WIDTH, 2, COLORS.citron);
      drawText(38, 18, "STILL / SOLA  -  " + input.invoiceNumber, 8, "F2", COLORS.paper);
      drawText(465, 18, "CONTINUED", 6, "F2", COLORS.citron);
      y = 70;
    }
  }
  function finishPage(): void {
    rule(38, 804, PAGE_WIDTH - 38, COLORS.line);
    drawText(38, 813, "RECORD OF RESERVATION CHARGES AND RECORDED TRANSACTIONS", 6.3, "F2", COLORS.muted);
    drawText(504, 813, "PAGE " + pageNumber, 6.3, "F2", COLORS.muted);
    pages.push(commands);
  }
  function ensureSpace(required: number): void {
    if (y + required <= 782) return;
    finishPage();
    startPage(true);
  }
  function sectionHeading(value: string): void {
    ensureSpace(35);
    drawText(38, y, value.toUpperCase(), 8, "F2", COLORS.coral);
    y += 18;
  }
  function detailColumn(x: number, top: number, title: string, value: string, width: number): number {
    drawLabel(x, top, title);
    return paragraph(x, top + 13, value, width, 9, 13, COLORS.ink);
  }
  function tableHeader(left: string): void {
    fillRect(38, y, PAGE_WIDTH - 76, 24, COLORS.mutedPaper);
    drawText(49, y + 8, left, 7, "F2", COLORS.forest);
    drawText(435, y + 8, "AMOUNT", 7, "F2", COLORS.forest);
    y += 24;
  }
  function tableRow(description: string, detail: string, amount: number, emphasis = false): void {
    const descriptionLines = wrapText(description, 56);
    const detailLines = wrapText(detail, 60);
    const lines = Math.max(descriptionLines.length, detailLines.length, 1);
    const height = Math.max(32, lines * 12 + 16);
    ensureSpace(height + 1);
    const top = y;
    descriptionLines.forEach(function(line, index) {
      drawText(49, top + 9 + index * 12, line, 8.3, emphasis ? "F2" : "F1", COLORS.ink);
    });
    detailLines.forEach(function(line, index) {
      drawText(255, top + 9 + index * 12, line, 7, "F1", COLORS.muted);
    });
    const formatted = money(amount, currency);
    drawText(PAGE_WIDTH - 49 - formatted.length * 4.2, top + 9, formatted, 8.3, emphasis ? "F2" : "F1", COLORS.ink);
    y += height;
    rule(49, y, PAGE_WIDTH - 49, COLORS.line, 0.45);
  }

  startPage(false);
  fillRect(38, y, PAGE_WIDTH - 76, 65, COLORS.paper);
  detailColumn(50, y + 11, "Invoice reference", input.invoiceNumber, 24);
  detailColumn(250, y + 11, "Reservation reference", input.bookingReference || input.invoiceNumber, 26);
  drawLabel(432, y + 11, "Issue date");
  drawText(432, y + 24, input.createdAt, 8.5, "F2", COLORS.ink);
  y += 79;

  sectionHeading("Guest and stay");
  const guestBottom = detailColumn(38, y, "Prepared for", input.guest, 32);
  paragraph(38, guestBottom + 1, input.email, 42, 8, 12, COLORS.muted);
  const roomBottom = detailColumn(310, y, "Room / accommodation", input.room, 38);
  paragraph(310, roomBottom + 1, String(input.guests) + " guests  -  " + String(stayNights) + " nights", 40, 8, 12, COLORS.muted);
  y = Math.max(guestBottom, roomBottom) + 32;
  const stayBottom = detailColumn(38, y, "Check-in", input.checkIn, 32);
  const checkoutBottom = detailColumn(205, y, "Check-out", input.checkOut, 32);
  detailColumn(390, y, "Reservation status", input.status.replace(/_/g, " "), 28);
  y = Math.max(stayBottom, checkoutBottom) + 28;

  sectionHeading("Itemized charges");
  tableHeader("DESCRIPTION");
  const nightlyAmount = safeAmount(input.roomSubtotal) / stayNights;
  tableRow(
    String(input.room) + " - accommodation",
    String(stayNights) + " night" + (stayNights === 1 ? "" : "s") + " · " + money(nightlyAmount, currency) + " / night",
    input.roomSubtotal,
  );
  for (const addOn of addOns) {
    tableRow(
      addOn.name,
      String(addOn.quantity) + " unit" + (addOn.quantity === 1 ? "" : "s") + " - " + money(addOn.price, currency),
      addOn.total,
    );
  }
  tableRow("Subtotal", "Room and selected services", input.subtotal, true);
  tableRow("Taxes" + (Number.isFinite(input.taxRate) ? " - " + input.taxRate + "%" : ""), "Applied to the reservation subtotal", input.tax);
  ensureSpace(57);
  fillRect(38, y + 2, PAGE_WIDTH - 76, 48, COLORS.forest);
  drawText(50, y + 18, "RESERVATION TOTAL", 8, "F2", COLORS.paper);
  const totalText = money(input.total, currency);
  drawText(PAGE_WIDTH - 50 - totalText.length * 5.1, y + 14, totalText, 12, "F2", COLORS.citron);
  y += 66;

  sectionHeading("Recorded payment activity");
  y = paragraph(38, y, "The entries below reflect transactions manually recorded in the property ledger. They are not confirmation of payment processor settlement.", 94, 7.5, 11, COLORS.muted) + 9;
  if (transactions.length) {
    tableHeader("ENTRY / METHOD / DATE");
    for (const entry of transactions) {
      const kind = entry.type === "refund" ? "Refund recorded" : "Payment recorded";
      const method = clean(entry.method.replace(/_/g, " "), 50);
      const detail = method + " - " + clean(entry.recordedAt, 36) + (entry.reference ? " - Ref " + clean(entry.reference, 48) : "");
      tableRow(kind, detail, entry.amount, entry.type === "refund");
    }
  } else {
    ensureSpace(34);
    drawText(49, y, "No payment or refund entries have been recorded for this reservation.", 8, "F1", COLORS.muted);
    y += 24;
  }
  ensureSpace(96);
  fillRect(38, y + 2, PAGE_WIDTH - 76, 78, COLORS.paper);
  drawLabel(50, y + 10, "Ledger payment status");
  drawText(50, y + 23, clean(input.paymentStatus || "unpaid").replace(/_/g, " ").toUpperCase(), 8.5, "F2", COLORS.ink);
  drawLabel(50, y + 43, "Outstanding balance");
  drawText(50, y + 56, money(balance, currency), 12, "F2", COLORS.forest);
  drawLabel(330, y + 12, "Recorded paid");
  drawText(330, y + 25, money(amountPaid, currency), 8.5, "F2", COLORS.ink);
  drawLabel(430, y + 47, "Recorded refunds");
  drawText(430, y + 60, money(refunded, currency), 7.5, "F2", COLORS.ink);
  y += 94;

  if (input.specialRequests && input.specialRequests.trim()) {
    sectionHeading("Guest requests");
    y = paragraph(38, y, input.specialRequests, 92, 8, 13, COLORS.ink) + 8;
  }

  ensureSpace(55);
  fillRect(38, y + 2, PAGE_WIDTH - 76, 42, COLORS.mutedPaper);
  paragraph(49, y + 10,
    "This invoice is a reservation statement for the demonstration property. It does not initiate card charges, bank transfers or external payment settlement. Payment figures reflect only recorded entries in the property ledger.",
    112, 7, 10, COLORS.muted);
  finishPage();

  const fontRegularId = 3 + pages.length * 2;
  const fontBoldId = fontRegularId + 1;
  const objects: string[] = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [" + pages.map(function(_page, index) { return (3 + index * 2) + " 0 R"; }).join(" ") + "] /Count " + pages.length + " >>",
  ];
  pages.forEach(function(pageCommands, index) {
    const pageId = 3 + index * 2;
    const stream = pageCommands.join("\n");
    const streamLength = new TextEncoder().encode(stream).length;
    objects.push(
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + number(PAGE_WIDTH) + " " + number(PAGE_HEIGHT) + "] /Resources << /Font << /F1 " + fontRegularId + " 0 R /F2 " + fontBoldId + " 0 R >> >> /Contents " + (pageId + 1) + " 0 R >>",
      "<< /Length " + streamLength + " >>\nstream\n" + stream + "\nendstream",
    );
  });
  objects.push(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
  );

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let index = 0; index < objects.length; index += 1) {
    offsets.push(pdf.length);
    pdf += (index + 1) + " 0 obj\n" + objects[index] + "\nendobj\n";
  }
  const xrefOffset = pdf.length;
  pdf += "xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n";
  for (let index = 1; index < offsets.length; index += 1) {
    pdf += String(offsets[index]).padStart(10, "0") + " 00000 n \n";
  }
  pdf += "trailer\n<< /Size " + (objects.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF";
  return new TextEncoder().encode(pdf);
}

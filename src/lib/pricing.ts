export type PriceableAddOn = {
  id: string; name: string; price: number;
  pricingType: "per_booking" | "per_night" | "per_guest_per_night";
};
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
export function calculateBookingPrice(input: {
  nightlyRate: number; nights: number; taxRate: number; guests: number; addOns?: PriceableAddOn[];
}) {
  const { nightlyRate, nights, taxRate, guests, addOns = [] } = input;
  if (!Number.isFinite(nightlyRate) || nightlyRate <= 0 || !Number.isInteger(nights) || nights < 1 ||
      !Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100 || !Number.isInteger(guests) || guests < 1) {
    throw new Error("Invalid booking price inputs.");
  }
  const roomSubtotal = roundMoney(nightlyRate * nights);
  const pricedAddOns = addOns.map((item) => {
    if (!Number.isFinite(item.price) || item.price < 0) throw new Error("Invalid add-on price.");
    const quantity = item.pricingType === "per_night" ? nights :
      item.pricingType === "per_guest_per_night" ? guests * nights : 1;
    return { ...item, quantity, total: roundMoney(item.price * quantity) };
  });
  const subtotal = roundMoney(roomSubtotal + pricedAddOns.reduce((sum, item) => sum + item.total, 0));
  const taxAmount = roundMoney(subtotal * taxRate / 100);
  return { roomSubtotal, addOns: pricedAddOns, subtotal, taxRate, taxAmount, total: roundMoney(subtotal + taxAmount) };
}

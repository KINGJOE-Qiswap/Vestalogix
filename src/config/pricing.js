export const PI_USD_RATE = 314159;

export function calculatePricing(weightKg) {
  const base = 0.00001;
  const weightCharge = 0.000005 * (weightKg || 0);
  const surcharge = 0.000002;
  const subtotal = base + weightCharge + surcharge;
  const vat = subtotal * 0.075;
  const totalPi = subtotal + vat;
  return { base, weightCharge, surcharge, vat, totalPi, totalUsd: totalPi * PI_USD_RATE };
}

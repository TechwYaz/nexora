// All prices are Egyptian pounds (whole pounds unless a fraction is real, e.g. VAT).
export const egp = (n: number) =>
  'EGP ' + n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })

// Egyptian VAT
export const VAT_RATE = 0.14

export function formatPrice(amount: number): string {
  let digits = `${amount}`
  let suffix = ' ₫'

  while (digits.length > 3) {
    suffix = '.' + digits.slice(-3) + suffix
    digits = digits.slice(0, -3)
  }

  return digits + suffix
}

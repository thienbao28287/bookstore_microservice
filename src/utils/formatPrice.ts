export function formatPrice(amount: number): string {
  let [digits, decimals] = String(amount).split('.')
  let suffix = decimals ? ',' + decimals + ' ₫' : ' ₫'

  while (digits.length > 3) {
    suffix = '.' + digits.slice(-3) + suffix
    digits = digits.slice(0, -3)
  }

  return digits + suffix
}

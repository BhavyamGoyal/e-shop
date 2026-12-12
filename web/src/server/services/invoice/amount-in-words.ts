const ONES: readonly string[] = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
  "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
];
const TENS: readonly string[] = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const SCALES: readonly (readonly [number, string])[] = [
  [10000000, "Crore"],
  [100000, "Lakh"],
  [1000, "Thousand"],
  [100, "Hundred"],
];

function words(value: number): string {
  const scale = SCALES.find(([size]): boolean => value >= size);
  if (scale) {
    const [size, name] = scale;
    return [words(Math.floor(value / size)), name, words(value % size)].filter(Boolean).join(" ");
  }
  if (value < 20) return ONES[value];
  return [TENS[Math.floor(value / 10)], ONES[value % 10]].filter(Boolean).join(" ");
}

export function amountInWords(paise: number): string {
  const rupees: number = Math.floor(paise / 100);
  const rest: number = paise % 100;
  const parts: string[] = [`Rupees ${words(rupees) || "Zero"}`];
  if (rest) parts.push(`and ${words(rest)} Paise`);
  return `${parts.join(" ")} Only`;
}

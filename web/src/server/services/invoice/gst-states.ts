const STATES: readonly (readonly [string, string, ...string[]])[] = [
  ["01", "Jammu and Kashmir", "jammu kashmir", "jk"],
  ["02", "Himachal Pradesh", "hp"],
  ["03", "Punjab", "pb"],
  ["04", "Chandigarh"],
  ["05", "Uttarakhand", "uttaranchal", "uk"],
  ["06", "Haryana", "hr"],
  ["07", "Delhi", "new delhi", "nct of delhi", "national capital territory of delhi", "dl"],
  ["08", "Rajasthan", "rj"],
  ["09", "Uttar Pradesh", "up"],
  ["10", "Bihar"],
  ["11", "Sikkim"],
  ["12", "Arunachal Pradesh"],
  ["13", "Nagaland"],
  ["14", "Manipur"],
  ["15", "Mizoram"],
  ["16", "Tripura"],
  ["17", "Meghalaya"],
  ["18", "Assam"],
  ["19", "West Bengal", "wb"],
  ["20", "Jharkhand"],
  ["21", "Odisha", "orissa"],
  ["22", "Chhattisgarh", "chattisgarh"],
  ["23", "Madhya Pradesh", "mp"],
  ["24", "Gujarat", "gj"],
  ["26", "Dadra and Nagar Haveli and Daman and Diu", "daman and diu", "dadra and nagar haveli"],
  ["27", "Maharashtra", "mh"],
  ["29", "Karnataka", "ka"],
  ["30", "Goa"],
  ["31", "Lakshadweep"],
  ["32", "Kerala", "kl"],
  ["33", "Tamil Nadu", "tamilnadu", "tn"],
  ["34", "Puducherry", "pondicherry"],
  ["35", "Andaman and Nicobar Islands", "andaman and nicobar"],
  ["36", "Telangana", "telengana", "ts"],
  ["37", "Andhra Pradesh", "ap"],
  ["38", "Ladakh"],
];

export interface GstState {
  code: string;
  name: string;
}

const normalize = (value: string): string =>
  value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z]+/g, " ")
    .trim();

export function stateByName(value: string): GstState | null {
  const wanted: string = normalize(value);
  const match = STATES.find(([, ...names]): boolean => names.some((name: string): boolean => normalize(name) === wanted));
  return match ? { code: match[0], name: match[1] } : null;
}

export function stateByCode(code: string): GstState | null {
  const match = STATES.find(([stateCode]): boolean => stateCode === code);
  return match ? { code: match[0], name: match[1] } : null;
}

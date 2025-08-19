export function capitalizeFirstLetter(val: string) {
  return String(val).charAt(0).toUpperCase() + String(val).slice(1);
}

export function isDate(val: string) {
  const parsed = Date.parse(val);
  return !isNaN(parsed);
}

export function isNumber(val: string) {
  return !isNaN(Number(val));
}

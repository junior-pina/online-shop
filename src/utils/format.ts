export function capitalizeFirstLetter(text: string): string {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatDate(dateInput: Date | string | number): string {
  const date = typeof dateInput === 'string' || typeof dateInput === 'number' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '';
  return date.toLocaleDateString('pt-BR'); // dd/MM/aaaa
}

export function randomPastDate(maxYears: number = 5): Date {
  const now = new Date();
  const days = Math.floor(Math.random() * (maxYears * 365));
  const past = new Date(now);
  past.setDate(now.getDate() - days);
  return past;
}
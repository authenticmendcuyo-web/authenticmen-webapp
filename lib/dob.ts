// Date of birth is collected as month + day only (no year). We persist it as a
// 'YYYY-MM-DD' string with a fixed sentinel year (2000, a leap year so Feb 29
// is valid) since the `members.dob` column is still a Postgres `date`. Any
// year previously stored is ignored on read — display/comparison code below
// only ever looks at the month/day portion.

export const MONTH_OPTIONS = [
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

const SENTINEL_YEAR = 2000;

export function daysInMonth(month: string): number {
  if (!month) return 31;
  return new Date(SENTINEL_YEAR, Number(month), 0).getDate();
}

export function parseDob(dob: string | null | undefined): { month: string; day: string } {
  if (!dob) return { month: '', day: '' };
  const [, month, day] = dob.split('-');
  return { month: month ?? '', day: day ?? '' };
}

export function buildDob(month: string, day: string): string | undefined {
  if (!month || !day) return undefined;
  return `${SENTINEL_YEAR}-${month}-${day.padStart(2, '0')}`;
}

export function fmtDobMonthDay(dob: string | null | undefined): string {
  const { month, day } = parseDob(dob);
  if (!month || !day) return '—';
  return new Date(SENTINEL_YEAR, Number(month) - 1, Number(day)).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
  });
}

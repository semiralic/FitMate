export const colors = {
  bg: '#EEF0EA',       // krećena zidna boja
  surface: '#FFFFFF',
  ink: '#16202E',
  muted: '#6B7480',
  line: '#DADDD3',
  accent: '#2442E8',   // kobalt (šipka/ploče)
  accentSoft: '#E3E8FF',
  low: '#2E9E5B',
  medium: '#E08A00',
  high: '#D93A3A',
};

export const parseDate = (s) => new Date(s.endsWith('Z') ? s : s + 'Z');
export const fmtDate = (s) => parseDate(s).toLocaleDateString('hr-HR');
export const fmtDateTime = (s) =>
  parseDate(s).toLocaleString('hr-HR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

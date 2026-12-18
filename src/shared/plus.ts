// Yalnızca pilot dağıtımını seçer. Üyelik doğrulaması yapmaz.
export const plusPilot = import.meta.env.VITE_PLUS_PILOT === 'true';

export function managerNumber(input: string): string {
  const digits = input.replace(/[ ()+-]/g, '');
  const local = digits.replace(/^(0090|90|0)/, '');
  return /^5\d{9}$/.test(local) ? '90' + local : '';
}

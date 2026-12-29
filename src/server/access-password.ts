/** Server-only family gate password from hosting secrets (never import from client). */
export function getFamilyAccessPassword(): string | null {
  const value = process.env.FAMILY_ACCESS_PASSWORD?.trim();
  if (!value) return null;
  return value;
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ParsedQr = { kind: "user" | "request"; id: string };

/** QR that identifies a Paypadi user (pay me any amount). */
export const userQr = (userId: string) => `paypadi://pay?u=${userId}`;

/** QR for a driver's payment request (fixed amount). */
export const requestQr = (requestId: string) => `paypadi://pay?r=${requestId}`;

export function parseQr(data: string): ParsedQr | null {
  const m = /^paypadi:\/\/pay\?([ur])=([0-9a-f-]{36})$/i.exec(data.trim());
  if (!m || !UUID.test(m[2])) return null;
  return { kind: m[1].toLowerCase() === "u" ? "user" : "request", id: m[2] };
}

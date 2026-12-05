const VERIFY_LICENSE_URL =
  'https://cxtnbtqzdqrxhamxavvw.supabase.co/functions/v1/verify-license';
const SUPABASE_PUBLISHABLE_KEY =
  'sb_publishable_JXqsUQoPUXZcYewEHBNXSw_rkyvdHte';
const APP_SLUG = 'audit-penawaran-lokal';
const DEVICE_ID_STORAGE_KEY = 'ztr_device_id';
const LICENSE_STORAGE_KEY = 'ztr_license_audit_penawaran_lokal';

export interface StoredLicense {
  valid: true;
  license_key: string;
  app_slug: string;
  device_id: string;
  activated_at: string;
}

let inMemoryDeviceId: string | null = null;

export interface VerifyLicenseResult {
  valid: boolean;
  licenseKey?: string;
  license?: StoredLicense;
  message?: string;
}

function generateUuidFallback(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'dev-' + Math.random().toString(36).slice(2, 10) + '-' + Date.now().toString(36);
}

export function getOrCreateDeviceId(): string {
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && existing.trim().length > 0) {
      inMemoryDeviceId = existing.trim();
      return inMemoryDeviceId;
    }
    const created = inMemoryDeviceId ?? generateUuidFallback();
    inMemoryDeviceId = created;
    window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, created);
    return created;
  } catch {
    if (!inMemoryDeviceId) {
      inMemoryDeviceId = generateUuidFallback();
    }
    return inMemoryDeviceId;
  }
}

export function readStoredLicense(): StoredLicense | null {
  try {
    const raw = window.localStorage.getItem(LICENSE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredLicense>;
    const currentDeviceId = getOrCreateDeviceId();
    if (
      parsed &&
      parsed.valid === true &&
      typeof parsed.license_key === 'string' &&
      parsed.license_key.trim().length > 0 &&
      parsed.app_slug === APP_SLUG &&
      parsed.device_id === currentDeviceId
    ) {
      return {
        valid: true,
        license_key: parsed.license_key.trim().toUpperCase(),
        app_slug: APP_SLUG,
        device_id: currentDeviceId,
        activated_at: typeof parsed.activated_at === 'string' ? parsed.activated_at : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function saveStoredLicense(licenseKey: string, deviceId: string): StoredLicense {
  const record: StoredLicense = {
    valid: true,
    license_key: licenseKey,
    app_slug: APP_SLUG,
    device_id: deviceId,
    activated_at: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors
  }
  return record;
}

export function clearStoredLicense(): void {
  try {
    window.localStorage.removeItem(LICENSE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function maskLicenseKey(licenseKey: string): string {
  const trimmed = licenseKey.trim();
  if (trimmed.length <= 8) return trimmed;
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`;
}

interface VerifyApiPayload {
  valid?: boolean;
  ok?: boolean;
  success?: boolean;
  activated?: boolean;
  status?: string;
  message?: string;
  error?: string | { message?: string };
  reason?: string;
  detail?: string;
  msg?: string;
  data?: {
    valid?: boolean;
    status?: string;
    message?: string;
    error?: string;
  };
}

function isSuccessPayload(payload: VerifyApiPayload): boolean {
  if (
    payload.valid === false ||
    payload.success === false ||
    payload.ok === false ||
    payload.error ||
    payload.data?.valid === false ||
    payload.data?.error
  ) {
    return false;
  }
  if (
    payload.valid === true ||
    payload.ok === true ||
    payload.success === true ||
    payload.activated === true ||
    payload.data?.valid === true
  ) {
    return true;
  }

  const statusText = (payload.status ?? payload.data?.status ?? '').toLowerCase().trim();
  return ['valid', 'active', 'success', 'ok', 'activated'].includes(statusText);
}

function extractServerMessage(payload: VerifyApiPayload, rawText: string, status: number): string {
  const candidates: Array<unknown> = [
    payload.message,
    typeof payload.error === 'string' ? payload.error : payload.error?.message,
    payload.reason,
    payload.detail,
    payload.msg,
    payload.data?.message,
    payload.data?.error,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }

  const trimmedRaw = rawText.trim();
  if (trimmedRaw.length > 0 && !trimmedRaw.startsWith('{') && !trimmedRaw.startsWith('<')) {
    return trimmedRaw.slice(0, 240);
  }

  return `Verifikasi lisensi ditolak oleh server (HTTP ${status}).`;
}

export async function verifyLicenseKey(rawLicenseKey: string): Promise<VerifyLicenseResult> {
  const normalizedKey = rawLicenseKey.trim().toUpperCase();
  if (!normalizedKey) {
    return {
      valid: false,
      message: 'Masukkan kode lisensi terlebih dahulu.',
    };
  }

  const deviceId = getOrCreateDeviceId();

  try {
    const response = await fetch(VERIFY_LICENSE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({
        license_key: normalizedKey,
        app_slug: APP_SLUG,
        device_id: deviceId,
      }),
    });

    const rawText = await response.text();
    let payload: VerifyApiPayload = {};

    if (rawText.trim().length > 0) {
      try {
        payload = JSON.parse(rawText) as VerifyApiPayload;
      } catch {
        return {
          valid: false,
          message: extractServerMessage({}, rawText, response.status),
        };
      }
    }

    if (response.ok && isSuccessPayload(payload)) {
      const saved = saveStoredLicense(normalizedKey, deviceId);
      return {
        valid: true,
        licenseKey: normalizedKey,
        license: saved,
        message: typeof payload.message === 'string' ? payload.message : undefined,
      };
    }

    return {
      valid: false,
      message: extractServerMessage(payload, rawText, response.status),
    };
  } catch (err: unknown) {
    const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
    return {
      valid: false,
      message: `Tidak dapat terhubung ke server verifikasi lisensi${detail}. Periksa koneksi internet Anda lalu coba lagi.`,
    };
  }
}

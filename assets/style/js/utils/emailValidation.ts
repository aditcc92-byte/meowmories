export interface EmailVerificationResult {
  valid: boolean;
  error?: string;
  normalizedEmail: string;
}

const DOMAIN_TYPO_SUGGESTIONS: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gmil.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'gmail.om': 'gmail.com',
  'gmaul.com': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yahho.com': 'yahoo.com',
  'yhoo.com': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'outlok.com': 'outlook.com',
  'outllok.com': 'outlook.com',
  'outloook.com': 'outlook.com',
  'hotmial.com': 'hotmail.com',
  'hotmal.com': 'hotmail.com',
  'hotmaill.com': 'hotmail.com',
  'icoud.com': 'icloud.com',
  'iclod.com': 'icloud.com',
  'icloud.co': 'icloud.com',
  'icloud.con': 'icloud.com',
};

const BLOCKED_DOMAINS = new Set<string>([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'testing.com',
  'fake.com',
  'fakemail.com',
  'invalid.com',
  'domain.com',
  'email.com',
  'mail.test',
  'asdf.com',
  'qwer.com',
  'abc.com',
  'xyz.com',
  'none.com',
  'noemail.com',
  'localhost',
  'mailinator.com',
  'tempmail.com',
  'temp-mail.org',
  '10minutemail.com',
  'yopmail.com',
  'guerrillamail.com',
  'guerrillamail.info',
  'sharklasers.com',
  'trashmail.com',
  'throwaway.email',
  'maildrop.cc',
  'getnada.com',
  'dispostable.com',
  'mohmal.com',
]);

const dnsMxCache = new Map<string, boolean>();

export function validateEmailSyntax(rawEmail: string): EmailVerificationResult {
  const normalized = rawEmail.trim().toLowerCase();

  if (!normalized) {
    return {
      valid: false,
      error: 'Alamat email wajib diisi.',
      normalizedEmail: normalized,
    };
  }

  if (/\s/.test(normalized)) {
    return {
      valid: false,
      error: 'Alamat email tidak boleh mengandung spasi.',
      normalizedEmail: normalized,
    };
  }

  const parts = normalized.split('@');
  if (parts.length !== 2) {
    return {
      valid: false,
      error: 'Format email tidak valid. Pastikan menggunakan satu tanda "@".',
      normalizedEmail: normalized,
    };
  }

  const [local, domain] = parts;

  if (!local || local.length > 64) {
    return {
      valid: false,
      error: 'Nama pengguna email tidak valid.',
      normalizedEmail: normalized,
    };
  }

  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return {
      valid: false,
      error: 'Format email tidak valid (penggunaan titik tidak tepat).',
      normalizedEmail: normalized,
    };
  }

  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) {
    return {
      valid: false,
      error: 'Format nama email mengandung karakter yang tidak diizinkan.',
      normalizedEmail: normalized,
    };
  }

  if (
    !domain ||
    domain.length > 253 ||
    domain.startsWith('.') ||
    domain.endsWith('.') ||
    domain.includes('..') ||
    !/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(domain)
  ) {
    return {
      valid: false,
      error: 'Domain email tidak valid. Contoh yang benar: nama@gmail.com.',
      normalizedEmail: normalized,
    };
  }

  const suggestedDomain = DOMAIN_TYPO_SUGGESTIONS[domain];
  if (suggestedDomain) {
    return {
      valid: false,
      error: `Domain "@${domain}" tidak ditemukan. Apakah maksud kamu "${local}@${suggestedDomain}"?`,
      normalizedEmail: normalized,
    };
  }

  if (BLOCKED_DOMAINS.has(domain)) {
    return {
      valid: false,
      error: 'Gunakan alamat email aktif pribadi kamu (email sementara atau contoh tidak dapat digunakan).',
      normalizedEmail: normalized,
    };
  }

  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    const cleanLocal = local.split('+')[0];
    if (
      cleanLocal.length < 6 ||
      cleanLocal.length > 30 ||
      !/^[a-z0-9.]+$/.test(cleanLocal)
    ) {
      return {
        valid: false,
        error: 'Alamat Gmail tidak valid. Pastikan nama akun Gmail terdiri dari 6–30 karakter (huruf, angka, atau titik).',
        normalizedEmail: normalized,
      };
    }
  }

  return {
    valid: true,
    normalizedEmail: normalized,
  };
}

interface DnsJsonResponse {
  Status?: number;
  Answer?: Array<{ type?: number; data?: string }>;
}

async function queryMxRecords(url: string, headers?: Record<string, string>): Promise<boolean | null> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(url, { signal: controller.signal, headers });
    if (!res.ok) return null;
    const data = (await res.json()) as DnsJsonResponse;
    if (typeof data.Status !== 'number') return null;
    // Status 3 = NXDOMAIN (domain does not exist)
    if (data.Status === 3) return false;
    if (data.Status === 0) {
      const hasMx =
        Array.isArray(data.Answer) &&
        data.Answer.some((rec) => rec.type === 15 && typeof rec.data === 'string' && rec.data.trim() !== '.' && rec.data.trim() !== '0 .');
      return hasMx;
    }
    return false;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}

async function checkDomainHasMailServer(domain: string): Promise<boolean | null> {
  if (dnsMxCache.has(domain)) {
    return dnsMxCache.get(domain) ?? null;
  }

  const encoded = encodeURIComponent(domain);
  let result = await queryMxRecords(`https://dns.google/resolve?name=${encoded}&type=MX`);
  if (result === null) {
    result = await queryMxRecords(`https://cloudflare-dns.com/dns-query?name=${encoded}&type=MX`, {
      Accept: 'application/dns-json',
    });
  }

  if (result !== null) {
    dnsMxCache.set(domain, result);
  }
  return result;
}

export async function verifyCustomerEmail(rawEmail: string): Promise<EmailVerificationResult> {
  const syntax = validateEmailSyntax(rawEmail);
  if (!syntax.valid) {
    return syntax;
  }

  const domain = syntax.normalizedEmail.split('@')[1];
  const hasMailServer = await checkDomainHasMailServer(domain);

  if (hasMailServer === false) {
    return {
      valid: false,
      error: `Email dengan domain "@${domain}" tidak ditemukan atau tidak aktif. Mohon masukkan alamat email yang benar-benar ada.`,
      normalizedEmail: syntax.normalizedEmail,
    };
  }

  return {
    valid: true,
    normalizedEmail: syntax.normalizedEmail,
  };
}

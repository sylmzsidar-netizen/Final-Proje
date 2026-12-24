import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, Linking, Share } from 'react-native';

export type PhotoSource = 'camera' | 'gallery' | 'none';

export type PickupPointId = 'danisma' | 'kutuphane' | 'rektorluk' | 'yemekhane';

export type SafePickupPoint = {
  id: PickupPointId;
  label: string;
  detail: string;
};

/** Kamuya açık, kameralı ve güvenli kampüs yüz yüze teslim noktaları (Kısıt 4). */
export const SAFE_PICKUP_POINTS: readonly SafePickupPoint[] = [
  {
    id: 'danisma',
    label: 'Kampüs Ana Danışma / Güvenlik Önü',
    detail: '7/24 güvenlik görevlisi ve kamera kaydı bulunan ana giriş noktası.',
  },
  {
    id: 'kutuphane',
    label: 'Merkez Kütüphane Girişi',
    detail: 'Kamuya açık, yoğun yaya trafiği ve güvenlik kameralı giriş alanı.',
  },
  {
    id: 'rektorluk',
    label: 'Öğrenci İşleri / Rektörlük Meydanı',
    detail: 'Açık kamusal alan; mesai saatlerinde yüksek görünürlük.',
  },
  {
    id: 'yemekhane',
    label: 'Merkezi Yemekhane Girişi',
    detail: 'Öğrencilerin yoğun bulunduğu açık ve kameralı buluşma noktası.',
  },
] as const;

export function getPickupPoint(id?: string | null): SafePickupPoint {
  return SAFE_PICKUP_POINTS.find((p) => p.id === id) ?? SAFE_PICKUP_POINTS[0];
}

// =========================================================================
// 1. GERÇEK KİŞİ DOĞRULAMA (@alparslan.edu.tr + Telefon OTP + Tek Hesap)
// =========================================================================

const VERIFIED_PHONES_KEY = 'artir_verified_phones_v1';
const DEVICE_ID_KEY = 'artir_device_id_v1';
const DELIVERIES_KEY = 'artir_deliveries_v1';
const REPORTS_KEY = 'artir_fraud_reports_v1';

/** Yalnızca Muş Alparslan Üniversitesi kurumsal/öğrenci e-postalarını kabul eder. */
export function isAlparslanEmail(raw: string): boolean {
  const email = raw.trim().toLowerCase();
  return /^[^\s@]+@(ogr\.)?alparslan\.edu\.tr$/.test(email);
}

/** Türkiye cep telefonu numarasını +905XXXXXXXXX biçimine normalleştirir. */
export function normalizeTurkishPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10 && digits.startsWith('5')) {
    return `+90${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('05')) {
    return `+90${digits.slice(1)}`;
  }
  if (digits.length === 12 && digits.startsWith('905')) {
    return `+${digits}`;
  }
  return null;
}

export function generateOtpCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function isPhoneRegisteredLocally(
  normalizedPhone: string,
  email: string,
): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(VERIFIED_PHONES_KEY);
    if (!raw) return false;
    const map = JSON.parse(raw) as Record<string, string>;
    const owner = map[normalizedPhone];
    return !!owner && owner !== email.trim().toLowerCase();
  } catch {
    return false;
  }
}

export async function registerVerifiedPhone(normalizedPhone: string, email: string) {
  try {
    const raw = await AsyncStorage.getItem(VERIFIED_PHONES_KEY);
    const map: Record<string, string> = raw ? JSON.parse(raw) : {};
    map[normalizedPhone] = email.trim().toLowerCase();
    await AsyncStorage.setItem(VERIFIED_PHONES_KEY, JSON.stringify(map));
  } catch {
    // Depolama hatasında kayıt akışını engelleme
  }
}

// =========================================================================
// 2. SHILL BIDDING KORUMASI (Cihaz Parmak İzi + Sunucu seller_id Kontrolü)
// =========================================================================

export async function getOrCreateDeviceId(): Promise<string> {
  try {
    const existing = await AsyncStorage.getItem(DEVICE_ID_KEY);
    if (existing) return existing;
    const created = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    await AsyncStorage.setItem(DEVICE_ID_KEY, created);
    return created;
  } catch {
    return 'dev_fallback';
  }
}

// =========================================================================
// 3. SAHTE İLAN + TESLİM GÜVENCESİ (Fotoğraf Kaynağı + Teslim Kanıtı + İhbar)
// =========================================================================

const META_PREFIX = '<!--ARTIR_TRUST:';
const META_SUFFIX = '-->';

export type AuctionTrustMeta = {
  photoSource: PhotoSource;
  pickupPointId: PickupPointId;
  sellerDeviceId?: string;
  plainDescription?: string;
};

export function encodeAuctionTrustMeta(meta: AuctionTrustMeta): string {
  const payload = JSON.stringify({
    ps: meta.photoSource,
    pp: meta.pickupPointId,
    sd: meta.sellerDeviceId ?? undefined,
  });
  const text = meta.plainDescription?.trim();
  return text
    ? `${text}\n${META_PREFIX}${payload}${META_SUFFIX}`
    : `${META_PREFIX}${payload}${META_SUFFIX}`;
}

export function decodeAuctionTrustMeta(description?: string | null): AuctionTrustMeta {
  const fallback: AuctionTrustMeta = {
    photoSource: 'none',
    pickupPointId: 'danisma',
    plainDescription: description?.trim() || undefined,
  };
  if (!description) return fallback;
  const start = description.indexOf(META_PREFIX);
  const end = start >= 0 ? description.indexOf(META_SUFFIX, start + META_PREFIX.length) : -1;
  if (start < 0 || end < 0) return fallback;

  try {
    const jsonStr = description.slice(start + META_PREFIX.length, end);
    const parsed = JSON.parse(jsonStr) as {
      ps?: PhotoSource;
      pp?: PickupPointId;
      sd?: string;
    };
    const plain = (description.slice(0, start) + description.slice(end + META_SUFFIX.length)).trim();
    return {
      photoSource: parsed.ps === 'camera' || parsed.ps === 'gallery' ? parsed.ps : 'none',
      pickupPointId: parsed.pp ?? 'danisma',
      sellerDeviceId: parsed.sd,
      plainDescription: plain || undefined,
    };
  } catch {
    return fallback;
  }
}

/** Her müzayede için deterministik 6 haneli yüz yüze teslim onay kodu üretir (FNV-1a). */
export function getDeliveryHandshakeCode(auctionId: string): string {
  let hash = 2166136261;
  for (let i = 0; i < auctionId.length; i++) {
    hash ^= auctionId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const num = (Math.abs(hash) % 900000) + 100000;
  return String(num);
}

export type DeliveryRecord = {
  auctionId: string;
  confirmedAt: number;
  pickupPointId: PickupPointId;
  proofPhotoUri?: string | null;
};

export async function getDeliveryRecord(auctionId: string): Promise<DeliveryRecord | null> {
  try {
    const raw = await AsyncStorage.getItem(DELIVERIES_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, DeliveryRecord>;
    return map[auctionId] ?? null;
  } catch {
    return null;
  }
}

export async function saveDeliveryConfirmation(record: DeliveryRecord) {
  try {
    const raw = await AsyncStorage.getItem(DELIVERIES_KEY);
    const map: Record<string, DeliveryRecord> = raw ? JSON.parse(raw) : {};
    map[record.auctionId] = record;
    await AsyncStorage.setItem(DELIVERIES_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export type FraudReport = {
  auctionId: string;
  reason: string;
  createdAt: number;
};

export async function getAuctionFraudReport(auctionId: string): Promise<FraudReport | null> {
  try {
    const raw = await AsyncStorage.getItem(REPORTS_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, FraudReport>;
    return map[auctionId] ?? null;
  } catch {
    return null;
  }
}

export async function saveAuctionFraudReport(report: FraudReport) {
  try {
    const raw = await AsyncStorage.getItem(REPORTS_KEY);
    const map: Record<string, FraudReport> = raw ? JSON.parse(raw) : {};
    map[report.auctionId] = report;
    await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

// =========================================================================
// 4. KİŞİ (FİZİKSEL) GÜVENLİK — BULUŞMA PAYLAŞIMI & ACİL DURUM
// =========================================================================

export async function shareMeetingLocation(input: {
  auctionTitle: string;
  pickupPoint: SafePickupPoint;
  counterpartyName: string;
}) {
  const timeStr = new Date().toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const message =
    `Artır Güvenli Buluşma Bildirimi\n` +
    `Ürün: ${input.auctionTitle}\n` +
    `Güvenli Teslim Noktası: ${input.pickupPoint.label}\n` +
    `Karşı taraf: ${input.counterpartyName}\n` +
    `Paylaşım saati: ${timeStr}\n` +
    `Not: Yalnızca kamuya açık ve kameralı kampüs alanında teslim yapılacaktır.`;

  await Share.share({
    title: 'Artır — Buluşma Yerimi Paylaş',
    message,
  });
}

export function triggerEmergencyAssistance(input: {
  auctionTitle: string;
  pickupPoint: SafePickupPoint;
  counterpartyName: string;
}) {
  Alert.alert(
    'Acil Durum Yardımı',
    `Güvenliğiniz önceliklidir.\n\nSeçili nokta: ${input.pickupPoint.label}\n\n112 Acil Çağrı Merkezi'ni arayabilir veya buluşma bilgilerinizi hemen bir yakınınızla paylaşabilirsiniz.`,
    [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Konumu Hemen Paylaş',
        onPress: () => {
          shareMeetingLocation(input).catch(() => undefined);
        },
      },
      {
        text: '112 Acil Ara',
        style: 'destructive',
        onPress: () => {
          Linking.openURL('tel:112').catch(() => {
            Alert.alert(
              'Arama açılamadı',
              'Lütfen telefonunuzdan doğrudan 112 Acil Çağrı Merkezi’ni arayın.',
            );
          });
        },
      },
    ],
  );
}

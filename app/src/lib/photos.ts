import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';

const PHOTO_BUCKET = 'auction-photos';
// Tüm cihazlarda hızlı yüklenmesi ve veritabanı/ağ sınırlarını aşmaması için sıkıştırma oranı
const JPEG_QUALITY = 0.2;

function decodeBase64ToBytes(b64: string): Uint8Array {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = b64.replace(/[^A-Za-z0-9+/=]/g, '');
  const pad = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  const byteLength = (clean.length * 3) / 4 - pad;
  const bytes = new Uint8Array(byteLength);
  let p = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const a = chars.indexOf(clean[i]);
    const b = chars.indexOf(clean[i + 1]);
    const c = clean[i + 2] === '=' ? 0 : chars.indexOf(clean[i + 2]);
    const d = clean[i + 3] === '=' ? 0 : chars.indexOf(clean[i + 3]);
    const triplet = (a << 18) | (b << 12) | (c << 6) | d;
    if (p < byteLength) bytes[p++] = (triplet >> 16) & 0xff;
    if (p < byteLength) bytes[p++] = (triplet >> 8) & 0xff;
    if (p < byteLength) bytes[p++] = triplet & 0xff;
  }
  return bytes;
}

/**
 * Seçilen/çekilen fotoğrafı önce Supabase Storage (`auction-photos` bucket varsa) yüklemeyi dener;
 * bucket tanımlı değilse veya çevrimdışıysa sıkıştırılmış JPEG data URI döndürür.
 * Böylece yalnızca satıcının telefonunda kalan yerel `file://` yerine tüm cihazlarda görüntülenir.
 */
async function resolveCrossDevicePhotoUri(asset: ImagePicker.ImagePickerAsset): Promise<string> {
  if (!asset.base64) {
    return asset.uri;
  }

  try {
    const path = `auctions/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.jpg`;
    const bytes = decodeBase64ToBytes(asset.base64);
    const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, bytes, {
      contentType: 'image/jpeg',
      upsert: false,
    });
    if (!error) {
      const { data } = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path);
      if (data?.publicUrl) return data.publicUrl;
    }
  } catch {
    // Storage bucket yoksa veya ağ hatası varsa sıkıştırılmış JPEG data URI'ye düş
  }

  return `data:image/jpeg;base64,${asset.base64}`;
}

// Galeri seçimi Android'in sistem fotoğraf seçicisini kullanır; ek depolama izni gerekmez.
export async function pickFromLibrary(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: JPEG_QUALITY,
    base64: true,
  });
  if (result.canceled || !result.assets?.[0]) return null;
  return resolveCrossDevicePhotoUri(result.assets[0]);
}

export async function takePhoto(): Promise<string | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) return null;
  const result = await ImagePicker.launchCameraAsync({
    quality: JPEG_QUALITY,
    base64: true,
  });
  if (result.canceled || !result.assets?.[0]) return null;
  return resolveCrossDevicePhotoUri(result.assets[0]);
}

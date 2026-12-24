import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, View } from 'react-native';
import { AppText, Field, FilterChip, PrimaryButton, SecondaryButton, Surface } from '../../src/components/ui';
import { CATEGORY_OPTIONS } from '../../src/data/categories';
import { getSession } from '../../src/lib/session';
import { pickFromLibrary, takePhoto } from '../../src/lib/photos';
import {
  SAFE_PICKUP_POINTS,
  encodeAuctionTrustMeta,
  getOrCreateDeviceId,
  getPickupPoint,
  type PhotoSource,
  type PickupPointId,
} from '../../src/lib/trustSafety';
import { createAuction } from '../../src/repository/auctionsRepo';
import type { AuctionCategory } from '../../src/types';
import { colors, spacing } from '../../src/theme';

export default function CreateAuctionScreen() {
  const [title, setTitle] = useState('');
  const [startPrice, setStartPrice] = useState('100');
  const [minutes, setMinutes] = useState('30');
  const [category, setCategory] = useState<AuctionCategory>('vintage');
  const [note, setNote] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoSource, setPhotoSource] = useState<PhotoSource>('none');
  const [pickupPointId, setPickupPointId] = useState<PickupPointId>('danisma');
  const [busy, setBusy] = useState(false);

  async function onCamera() {
    try {
      const uri = await takePhoto();
      if (uri) {
        setPhotoUri(uri);
        setPhotoSource('camera');
      } else {
        Alert.alert('Kamera', 'İzin verilmedi veya iptal edildi.');
      }
    } catch (e) {
      Alert.alert('Kamera hatası', e instanceof Error ? e.message : 'Fotoğraf çekilemedi.');
    }
  }

  async function onGallery() {
    try {
      const uri = await pickFromLibrary();
      if (uri) {
        setPhotoUri(uri);
        setPhotoSource('gallery');
      }
    } catch (e) {
      Alert.alert('Galeri hatası', e instanceof Error ? e.message : 'Fotoğraf seçilemedi.');
    }
  }

  async function onPublish() {
    const price = Number(startPrice.replace(',', '.'));
    const dur = Number(minutes);
    if (title.trim().length < 3) {
      Alert.alert('Başlık', 'En az 3 karakter girin.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      Alert.alert('Fiyat', 'Geçerli bir başlangıç fiyatı girin.');
      return;
    }
    if (!Number.isFinite(dur) || dur < 1) {
      Alert.alert('Süre', 'En az 1 dakika olmalı.');
      return;
    }

    setBusy(true);
    try {
      const session = await getSession();
      if (!session.userId) {
        router.replace('/auth');
        return;
      }
      const sellerDeviceId = await getOrCreateDeviceId();
      const trustDescription = encodeAuctionTrustMeta({
        photoSource,
        pickupPointId,
        sellerDeviceId,
      });
      const auction = await createAuction({
        sellerId: session.userId,
        title,
        category,
        startPrice: price,
        durationMinutes: dur,
        conditionNote: note,
        description: trustDescription,
        photoUri,
      });
      Alert.alert('Yayınlandı', 'Müzayede yayında. Bağlantıyı Instagram duyurunda paylaşabilirsin.');
      if (auction) router.push(`/auction/${auction.id}`);
    } catch (e) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'Oluşturulamadı');
    } finally {
      setBusy(false);
    }
  }

  const selectedPickup = getPickupPoint(pickupPointId);

  return (
    <ScrollView
      style={styles.wrap}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: 48, gap: spacing.md }}
      keyboardShouldPersistTaps="handled"
    >
      <AppText variant="caption">
        İlan görseli için kamera veya galeriden fotoğraf seçebilirsiniz. Güvenilirlik için canlı kamera çekimi önerilir.
      </AppText>

      <Surface style={{ gap: spacing.sm }}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photo} accessibilityLabel="İlan fotoğrafı" />
        ) : (
          <View style={styles.photoPlaceholder}>
            <AppText variant="caption">Fotoğraf yok</AppText>
          </View>
        )}
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <SecondaryButton label="Kamera" onPress={onCamera} />
          </View>
          <View style={{ flex: 1 }}>
            <SecondaryButton label="Galeri" onPress={onGallery} />
          </View>
        </View>
        {photoSource === 'camera' ? (
          <AppText variant="caption" style={{ color: colors.live }}>
            ● Canlı kamera kanıtı — alıcıya “Kamera ile çekildi” rozeti gösterilecek.
          </AppText>
        ) : photoSource === 'gallery' ? (
          <AppText variant="caption" style={{ color: colors.ending }}>
            ▲ Galeriden seçildi — çalıntı fotoğraf riskine karşı alıcıya uyarı gösterilecek. Güven için canlı kamera önerilir.
          </AppText>
        ) : null}
      </Surface>

      <Surface style={{ gap: spacing.md }}>
        <Field label="Başlık" value={title} onChangeText={setTitle} placeholder="Örn. Vintage deri ceket" />
        <AppText variant="label">Kategori</AppText>
        <View style={styles.chips}>
          {CATEGORY_OPTIONS.map((c) => (
            <FilterChip
              key={c.id}
              label={c.label}
              selected={category === c.id}
              onPress={() => setCategory(c.id)}
            />
          ))}
        </View>

        <AppText variant="label">Güvenli Kampüs Teslim Noktası</AppText>
        <View style={styles.chips}>
          {SAFE_PICKUP_POINTS.map((p) => (
            <FilterChip
              key={p.id}
              label={p.label}
              selected={pickupPointId === p.id}
              onPress={() => setPickupPointId(p.id)}
            />
          ))}
        </View>
        <AppText variant="caption" style={{ color: colors.muted }}>
          {selectedPickup.detail}
        </AppText>

        <Field
          label="Başlangıç fiyatı (TL)"
          value={startPrice}
          onChangeText={setStartPrice}
          keyboardType="decimal-pad"
        />
        <Field
          label="Süre (dakika)"
          value={minutes}
          onChangeText={setMinutes}
          keyboardType="number-pad"
        />
        <Field
          label="Durum notu"
          value={note}
          onChangeText={setNote}
          placeholder="Yeni / ikinci el"
        />
        <PrimaryButton
          label={busy ? 'Yayınlanıyor…' : 'Müzayedeyi yayınla'}
          onPress={onPublish}
          disabled={busy}
          tone="live"
        />
      </Surface>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.canvas },
  photo: { width: '100%', height: 180, borderRadius: 8 },
  photoPlaceholder: {
    height: 140,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  row: { flexDirection: 'row', gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});

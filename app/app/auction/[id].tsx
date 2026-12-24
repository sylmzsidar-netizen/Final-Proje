import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  View,
} from 'react-native';
import { AppText, Badge, Field, PrimaryButton, SecondaryButton, Surface } from '../../src/components/ui';
import { formatClock, formatCountdown, formatTry } from '../../src/lib/money';
import { takePhoto } from '../../src/lib/photos';
import { getSession } from '../../src/lib/session';
import {
  decodeAuctionTrustMeta,
  getAuctionFraudReport,
  getDeliveryHandshakeCode,
  getDeliveryRecord,
  getOrCreateDeviceId,
  getPickupPoint,
  saveAuctionFraudReport,
  saveDeliveryConfirmation,
  shareMeetingLocation,
  triggerEmergencyAssistance,
  type DeliveryRecord,
  type FraudReport,
} from '../../src/lib/trustSafety';
import {
  getAuction,
  statusLabel,
  subscribeToAuctionLive,
  unsubscribe,
} from '../../src/repository/auctionsRepo';
import {
  cancelAutoBid,
  getMyAutoBid,
  listBids,
  placeBid,
  setAutoBid,
} from '../../src/repository/bidsRepo';
import type { AuctionWithSeller, BidView } from '../../src/types';
import { colors, spacing } from '../../src/theme';

export default function AuctionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [auction, setAuction] = useState<AuctionWithSeller | null>(null);
  const [bids, setBids] = useState<BidView[]>([]);
  const [now, setNow] = useState(Date.now());
  const [userId, setUserId] = useState<string | null>(null);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [custom, setCustom] = useState('');
  const [autoMaxInput, setAutoMaxInput] = useState('');
  const [myAutoMax, setMyAutoMax] = useState<number | null>(null);
  const [deliveryRecord, setDeliveryRecord] = useState<DeliveryRecord | null>(null);
  const [deliveryCodeInput, setDeliveryCodeInput] = useState('');
  const [proofPhotoUri, setProofPhotoUri] = useState<string | null>(null);
  const [fraudReport, setFraudReport] = useState<FraudReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [realtimeStatus, setRealtimeStatus] = useState<'connecting' | 'connected' | 'error'>(
    'connecting',
  );
  const reloadSeqRef = useRef(0);
  const reloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reload = useCallback(async () => {
    if (!id) return;
    const seq = ++reloadSeqRef.current;
    try {
      const [a, b, sess, devId, dRec, fRep] = await Promise.all([
        getAuction(id),
        listBids(id),
        getSession(),
        getOrCreateDeviceId(),
        getDeliveryRecord(id),
        getAuctionFraudReport(id),
      ]);
      // Daha eski bir HTTP cevabı daha güncel verinin üzerine yazmasın.
      if (seq !== reloadSeqRef.current) return;
      setAuction(a);
      setBids(b);
      setDeviceId(devId);
      setDeliveryRecord(dRec);
      setFraudReport(fRep);
      if (sess.userId) {
        setUserId(sess.userId);
        const myAuto = await getMyAutoBid(id, sess.userId);
        if (seq !== reloadSeqRef.current) return;
        setMyAutoMax(myAuto);
      }
      setNotFound(a === null);
      setLoadError(false);
    } catch {
      if (seq !== reloadSeqRef.current) return;
      // Ağ kesilince eldeki veriyi koru; ekranı boşaltıp "Yükleniyor"da bırakma.
      setLoadError(true);
    }
  }, [id]);

  // 50+ ardışık Realtime teklifte HTTP selini önlemek için yenilemeleri 250 ms birleştir.
  const scheduleReload = useCallback(() => {
    if (reloadTimerRef.current) return;
    reloadTimerRef.current = setTimeout(() => {
      reloadTimerRef.current = null;
      reload();
    }, 250);
  }, [reload]);

  useEffect(() => {
    return () => {
      if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current);
    };
  }, []);

  useEffect(() => {
    getSession().then((s) => setUserId(s.userId));
    reload();
  }, [reload]);

  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    // Canlı güncelleme Realtime ile gelir; ağ düşerse diye 20 sn'de bir yedek yenileme.
    const r = setInterval(() => {
      reload();
    }, 20000);
    return () => {
      clearInterval(t);
      clearInterval(r);
    };
  }, [reload]);

  // Çekirdek özellik 2: tek birleşik canlı Realtime kanalı — WebSocket payload'ı anında uygulanır, liste birleştirilerek yenilenir.
  useEffect(() => {
    if (!id) return;
    setRealtimeStatus('connecting');
    const liveChannel = subscribeToAuctionLive(id, {
      onBid: () => scheduleReload(),
      onAuction: (payload) => {
        const row = payload?.new as
          | {
              current_price?: number;
              ends_at?: number;
              extension_count?: number;
              status?: AuctionWithSeller['status'];
              winner_bid_id?: string | null;
            }
          | undefined;
        if (row) {
          setAuction((prev) =>
            prev
              ? {
                  ...prev,
                  currentPrice:
                    typeof row.current_price === 'number'
                      ? Math.max(prev.currentPrice, row.current_price)
                      : prev.currentPrice,
                  endsAt: typeof row.ends_at === 'number' ? row.ends_at : prev.endsAt,
                  extensionCount:
                    typeof row.extension_count === 'number'
                      ? row.extension_count
                      : prev.extensionCount,
                  status: row.status ?? prev.status,
                  winnerBidId:
                    row.winner_bid_id !== undefined ? row.winner_bid_id : prev.winnerBidId,
                }
              : prev,
          );
        }
        scheduleReload();
      },
      onStatus: (status) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeStatus('connected');
          scheduleReload();
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setRealtimeStatus('error');
        }
      },
    });
    return () => {
      unsubscribe(liveChannel);
    };
  }, [id, scheduleReload]);

  const trustMeta = decodeAuctionTrustMeta(auction?.description);
  const pickupPoint = getPickupPoint(trustMeta.pickupPointId);
  const isSeller = !!auction && userId === auction.sellerId;
  const isSameDeviceSeller =
    !isSeller &&
    !!trustMeta.sellerDeviceId &&
    !!deviceId &&
    trustMeta.sellerDeviceId === deviceId;

  async function submitBid(amount: number) {
    if (!auction || !userId) return;
    if (isSameDeviceSeller) {
      Alert.alert(
        'Shill bidding koruması',
        'Bu ilan bu cihazdan oluşturulduğu için farklı hesapla da teklif veremezsiniz.',
      );
      return;
    }
    Alert.alert(
      'Teklifi onayla',
      `${formatTry(amount)} teklif geri alınamaz. Devam edilsin mi?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Teklif ver',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              const result = await placeBid({
                auctionId: auction.id,
                bidderId: userId,
                amount,
                idempotencyKey: `bid_${auction.id}_${userId}_${amount}`,
              });
              if (!result.ok) {
                Alert.alert(
                  result.conflict ? 'Eş zamanlı teklif çakışması' : 'Teklif alınamadı',
                  result.reason,
                );
              } else if ('queued' in result && result.queued) {
                Alert.alert(
                  'Çevrimdışı',
                  'Teklif kuyruğa alındı; ağ gelince gönderilecek.',
                );
              } else if ('idempotent' in result && result.idempotent) {
                Alert.alert(
                  'Teklif zaten kayıtlı',
                  'Bu tutardaki teklifiniz daha önce işlendi; mükerrer kayıt oluşturulmadı.',
                );
              } else if ('extended' in result && result.extended) {
                Alert.alert('Süre uzadı', 'Son 2 dakikada teklif — süre 2 dk uzatıldı.');
              }
              await reload();
            } catch {
              Alert.alert('Teklif alınamadı', 'Beklenmeyen bir sorun oldu. Tekrar dene.');
            } finally {
              setBusy(false);
            }
          },
        },
      ],
    );
  }

  async function submitAutoBid() {
    if (!auction || !userId) return;
    if (isSameDeviceSeller) {
      Alert.alert(
        'Shill bidding koruması',
        'Bu ilan bu cihazdan oluşturulduğu için farklı hesapla da otomatik teklif veremezsiniz.',
      );
      return;
    }
    const n = Number(autoMaxInput.replace(',', '.'));
    if (!Number.isFinite(n) || n <= 0 || n > 10_000_000) {
      Alert.alert('Üst limit', 'Geçerli bir üst limit girin (0’dan büyük, en fazla 10.000.000 TL).');
      return;
    }
    Alert.alert(
      'Otomatik teklifi onayla',
      `Sistem sizin adınıza en fazla ${formatTry(n)} tutarına kadar otomatik artırma yapacak. Onaylıyor musunuz?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Kaydet',
          onPress: async () => {
            setBusy(true);
            try {
              const res = await setAutoBid(auction.id, n);
              if (!res.ok) {
                Alert.alert('Otomatik teklif alınamadı', res.reason);
              } else {
                setAutoMaxInput('');
                Alert.alert(
                  'Otomatik teklif aktif',
                  `Üst limitiniz ${formatTry(res.maxAmount)} kaydedildi. Güncel fiyat: ${formatTry(res.currentPrice)}.`,
                );
              }
              await reload();
            } finally {
              setBusy(false);
            }
          },
        },
      ],
    );
  }

  async function onCancelAutoBid() {
    if (!auction || !userId) return;
    setBusy(true);
    try {
      await cancelAutoBid(auction.id, userId);
      setMyAutoMax(null);
      Alert.alert('Otomatik teklif', 'Otomatik teklif üst limitiniz iptal edildi.');
    } finally {
      setBusy(false);
    }
  }

  async function onCaptureProofPhoto() {
    try {
      const uri = await takePhoto();
      if (uri) setProofPhotoUri(uri);
      else Alert.alert('Kamera', 'İzin verilmedi veya iptal edildi.');
    } catch {
      Alert.alert('Kamera hatası', 'Teslim kanıtı fotoğrafı çekilemedi.');
    }
  }

  async function onConfirmDelivery() {
    if (!auction) return;
    const expected = getDeliveryHandshakeCode(auction.id);
    if (deliveryCodeInput.trim() !== expected) {
      Alert.alert(
        'Kod eşleşmedi',
        'Lütfen yüz yüze teslim sırasında satıcının ekranındaki 6 haneli teslim kodunu doğru girin.',
      );
      return;
    }
    const record: DeliveryRecord = {
      auctionId: auction.id,
      confirmedAt: Date.now(),
      pickupPointId: pickupPoint.id,
      proofPhotoUri,
    };
    await saveDeliveryConfirmation(record);
    setDeliveryRecord(record);
    Alert.alert('Teslim kanıtı onaylandı', 'Güvenli kampüs teslimi başarıyla kaydedildi.');
  }

  function onReportFraud() {
    if (!auction) return;
    const submitReport = async (reason: string) => {
      const rep: FraudReport = {
        auctionId: auction.id,
        reason,
        createdAt: Date.now(),
      };
      await saveAuctionFraudReport(rep);
      setFraudReport(rep);
      Alert.alert(
        'İhbar kaydı alındı',
        `"${reason}" nedeniyle bildirim oluşturuldu. Güvenlik incelemesi için kayıt altına alındı.`,
      );
    };

    Alert.alert(
      'Sahte İlan / Sorun Bildir',
      'Bu ilanla ilgili tespit ettiğiniz riski seçin:',
      [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Çalıntı / stok fotoğraf', onPress: () => submitReport('Çalıntı / stok fotoğraf') },
        {
          text: 'Var olmayan ürün / sahte ilan',
          onPress: () => submitReport('Var olmayan ürün / sahte ilan'),
        },
        {
          text: 'Teslim edilmedi / uyumsuz ürün',
          style: 'destructive',
          onPress: () => submitReport('Teslim edilmedi / uyumsuz ürün'),
        },
      ],
    );
  }

  if (!auction) {
    return (
      <View style={styles.wrap}>
        <AppText style={{ padding: spacing.md }}>
          {loadError
            ? 'Bağlantı yok. Müzayede yüklenemedi; bağlantı gelince kendiliğinden yenilenecek.'
            : notFound
              ? 'Müzayede bulunamadı.'
              : 'Yükleniyor…'}
        </AppText>
      </View>
    );
  }

  const winnerBid = auction.winnerBidId
    ? bids.find((b) => b.id === auction.winnerBidId)
    : undefined;
  const iWon = !!winnerBid && winnerBid.bidderId === userId;

  const msLeft = auction.endsAt - now;
  const ending = auction.status === 'active' && msLeft <= 15 * 60 * 1000;
  const nextMin =
    bids.length === 0 ? auction.startPrice : auction.currentPrice + auction.minIncrement;
  const amLeading = bids[0]?.bidderId === userId;
  const deliveryCode = getDeliveryHandshakeCode(auction.id);
  const sellerTrust = auction.sellerTrustScore ?? 100;
  const sellerCompleted = auction.sellerCompletedCount ?? 0;
  const sellerViolations = auction.sellerViolationScore ?? 0;
  const sellerVerified = (auction.sellerVerificationLevel ?? 1) >= 2;
  const counterpartyName = isSeller ? winnerBid?.bidderName ?? 'Alıcı' : auction.sellerName;

  return (
    <FlatList
      style={styles.wrap}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: 48 }}
      data={bids}
      keyExtractor={(b) => b.id}
      ListHeaderComponent={
        <View style={{ gap: spacing.md }}>
          {loadError ? (
            <AppText variant="caption" style={{ color: colors.danger }}>
              Bağlantı yok — son bilinen veriler gösteriliyor.
            </AppText>
          ) : null}
          {auction.photoUri ? (
            <Image source={{ uri: auction.photoUri }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <AppText variant="caption">Görsel yok</AppText>
            </View>
          )}
          {trustMeta.photoSource === 'camera' ? (
            <AppText variant="caption" style={{ color: colors.live }}>
              ● Canlı kamera fotoğrafı (anlık çekim kanıtı)
            </AppText>
          ) : trustMeta.photoSource === 'gallery' ? (
            <AppText variant="caption" style={{ color: colors.ending }}>
              ▲ Galeriden yüklendi — çalıntı/stok görsel riskine karşı teslimde ürünü canlı kontrol edin.
            </AppText>
          ) : null}

          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <AppText variant="title" style={{ flex: 1 }}>
              {auction.title}
            </AppText>
            <Badge
              label={
                auction.status === 'active'
                  ? ending
                    ? 'Bitiyor'
                    : 'Aktif'
                  : statusLabel(auction.status)
              }
              tone={
                auction.status !== 'active' ? 'muted' : ending ? 'ending' : 'live'
              }
            />
          </View>

          <Surface style={styles.heroMetrics}>
            <View>
              <AppText variant="label">Kalan süre</AppText>
              <AppText
                style={{
                  ...styles.timer,
                  color: ending ? colors.ending : colors.ink,
                }}
              >
                {auction.status === 'active' ? formatCountdown(msLeft) : '—'}
              </AppText>
            </View>
            <View>
              <AppText variant="label">Güncel fiyat</AppText>
              <AppText style={styles.price}>{formatTry(auction.currentPrice)}</AppText>
            </View>
          </Surface>

          {auction.status === 'active' && userId ? (
            <AppText
              variant="caption"
              style={{ color: isSameDeviceSeller ? colors.danger : amLeading ? colors.live : colors.danger }}
            >
              {isSeller
                ? 'Bu sizin müzayedeniz — teklif veremezsiniz.'
                : isSameDeviceSeller
                  ? 'Shill bidding koruması: Bu ilan bu cihazdan oluşturulduğu için farklı hesapla da teklif veremezsiniz.'
                  : amLeading
                    ? 'Öndesiniz'
                    : bids.length
                      ? 'Teklifiniz geçildi'
                      : 'Henüz teklif yok'}
            </AppText>
          ) : null}

          <AppText variant="caption">
            {loadError
              ? '● Çevrimdışı'
              : realtimeStatus === 'connected'
                ? '● Canlı senkron'
                : realtimeStatus === 'error'
                  ? '● Yeniden bağlanıyor'
                  : '● Bağlanıyor…'}{' '}
            · {bids.length} teklif · Min artış {formatTry(auction.minIncrement)} · Uzatma {auction.extensionCount}/30
            {auction.conditionNote ? ` · ${auction.conditionNote}` : ''}
          </AppText>

          {auction.status === 'active' && !isSeller ? (
            <Surface style={{ gap: spacing.sm }}>
              <PrimaryButton
                label={busy ? '…' : `+${formatTry(auction.minIncrement)} teklif`}
                onPress={() => submitBid(nextMin)}
                disabled={busy || isSameDeviceSeller}
                tone="live"
              />
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <SecondaryButton
                    label={`+${2 * auction.minIncrement}`}
                    onPress={() =>
                      submitBid(auction.currentPrice + 2 * auction.minIncrement)
                    }
                    disabled={busy || isSameDeviceSeller}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <SecondaryButton
                    label={`+${5 * auction.minIncrement}`}
                    onPress={() =>
                      submitBid(auction.currentPrice + 5 * auction.minIncrement)
                    }
                    disabled={busy || isSameDeviceSeller}
                  />
                </View>
              </View>
              <Field
                label="Serbest tutar (TL)"
                value={custom}
                onChangeText={setCustom}
                keyboardType="decimal-pad"
                placeholder={String(nextMin)}
              />
              <PrimaryButton
                label="Serbest tutarla teklif ver"
                onPress={() => {
                  const n = Number(custom.replace(',', '.'));
                  if (!Number.isFinite(n) || n <= 0 || n > 10_000_000) {
                    Alert.alert('Tutar', 'Geçerli bir tutar girin (0’dan büyük, en fazla 10.000.000 TL).');
                    return;
                  }
                  submitBid(n);
                }}
                disabled={busy || isSameDeviceSeller}
              />
            </Surface>
          ) : null}

          {auction.status === 'active' && !isSeller ? (
            <Surface style={{ gap: spacing.sm }}>
              <AppText variant="headline">Otomatik teklif (Üst limit)</AppText>
              <AppText variant="caption">
                En fazla ne kadar vereceğini belirle; biri seni geçerse sistem senin adına otomatik artırır.
              </AppText>
              {myAutoMax !== null ? (
                <View style={styles.row}>
                  <AppText variant="bodyStrong" style={{ flex: 1, color: colors.live }}>
                    Aktif üst limitiniz: {formatTry(myAutoMax)}
                  </AppText>
                  <SecondaryButton label="İptal et" onPress={onCancelAutoBid} disabled={busy} />
                </View>
              ) : null}
              <Field
                label="En fazla tutar (TL)"
                value={autoMaxInput}
                onChangeText={setAutoMaxInput}
                keyboardType="decimal-pad"
                placeholder={String(nextMin + 2 * auction.minIncrement)}
              />
              <SecondaryButton
                label="Otomatik teklifi kaydet"
                onPress={submitAutoBid}
                disabled={busy || isSameDeviceSeller}
              />
            </Surface>
          ) : null}

          {auction.status === 'ended_winner' ? (
            <Surface style={{ gap: spacing.sm }}>
              <AppText variant="headline">
                {iWon ? 'Kazandınız!' : 'Müzayede bitti'}
              </AppText>
              <AppText variant="caption">
                {iWon ? 'Kazanan teklifiniz' : `Kazanan: ${winnerBid?.bidderName ?? '—'} · teklif`}:{' '}
                {formatTry(auction.currentPrice)} (ödeme sistemi yakında)
              </AppText>
            </Surface>
          ) : null}

          <Surface style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <AppText variant="headline" style={{ flex: 1 }}>
                Satıcı İtibar ve Güven Kartı
              </AppText>
              <Badge
                label={sellerVerified ? 'Seviye 2 · @alparslan + OTP' : 'Seviye 1 · E-posta'}
                tone={sellerVerified ? 'live' : 'muted'}
              />
            </View>
            <AppText variant="bodyStrong">{auction.sellerName}</AppText>
            <AppText variant="caption">
              İtibar puanı: {sellerTrust}/100 · Tamamlanan teslim: {sellerCompleted} · İhlal: {sellerViolations}
            </AppText>
            <AppText variant="bodyStrong" style={{ marginTop: 2 }}>
              Güvenli teslim noktası: {pickupPoint.label}
            </AppText>
            <AppText variant="caption">{pickupPoint.detail}</AppText>
            <AppText variant="caption" style={{ color: colors.muted }}>
              Artır ödeme aracılığı yapmaz; güven kurumsal kimlik (@alparslan.edu.tr + OTP), satıcı itibar geçmişi, canlı fotoğraf sinyali ve kamuya açık kampüs teslimiyle sağlanır.
            </AppText>
          </Surface>

          <Surface style={{ gap: spacing.sm }}>
            <AppText variant="headline">Yüz Yüze Güvenli Teslim ve Fiziksel Güvenlik</AppText>
            {auction.status === 'ended_winner' && (iWon || isSeller) ? (
              deliveryRecord ? (
                <AppText variant="caption" style={{ color: colors.live }}>
                  ● Teslim kanıtı onaylandı ({formatClock(deliveryRecord.confirmedAt)} · {getPickupPoint(deliveryRecord.pickupPointId).label})
                </AppText>
              ) : isSeller ? (
                <Surface style={styles.codeBox}>
                  <AppText variant="label">Teslim Onay Kodu (Satıcı)</AppText>
                  <AppText style={styles.codeText}>{deliveryCode}</AppText>
                  <AppText variant="caption">
                    Alıcı ürünü kontrol edip teslim aldığında bu 6 haneli kodu kendi ekranına girmelidir.
                  </AppText>
                </Surface>
              ) : (
                <View style={{ gap: spacing.sm }}>
                  <Field
                    label="Satıcının 6 haneli teslim kodu"
                    value={deliveryCodeInput}
                    onChangeText={setDeliveryCodeInput}
                    keyboardType="number-pad"
                    maxLength={6}
                    placeholder="000000"
                  />
                  {proofPhotoUri ? (
                    <Image source={{ uri: proofPhotoUri }} style={styles.proofPhoto} />
                  ) : null}
                  <SecondaryButton
                    label={proofPhotoUri ? 'Kanıt fotoğrafını yenile' : 'Teslim fotoğrafı çek (kanıt)'}
                    onPress={onCaptureProofPhoto}
                  />
                  <PrimaryButton label="Teslimi onayla" onPress={onConfirmDelivery} tone="live" />
                </View>
              )
            ) : (
              <AppText variant="caption">
                Buluşmayı yalnızca {pickupPoint.label} gibi kamuya açık ve kameralı kampüs alanlarında yapın.
              </AppText>
            )}

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <SecondaryButton
                  label="Buluşma yerimi paylaş"
                  onPress={() =>
                    shareMeetingLocation({
                      auctionTitle: auction.title,
                      pickupPoint,
                      counterpartyName,
                    }).catch(() => undefined)
                  }
                />
              </View>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  label="Acil durum (112)"
                  onPress={() =>
                    triggerEmergencyAssistance({
                      auctionTitle: auction.title,
                      pickupPoint,
                      counterpartyName,
                    })
                  }
                  tone="danger"
                />
              </View>
            </View>

            {!isSeller ? (
              fraudReport ? (
                <AppText variant="caption" style={{ color: colors.ending }}>
                  ● İhbar kaydı alındı: {fraudReport.reason}
                </AppText>
              ) : (
                <SecondaryButton label="Sahte ilan / sorun bildir" onPress={onReportFraud} />
              )
            ) : null}
          </Surface>

          <AppText variant="headline">Teklif geçmişi</AppText>
        </View>
      }
      ListEmptyComponent={
        <AppText variant="caption" style={{ marginTop: 8 }}>
          Henüz teklif yok.
        </AppText>
      }
      renderItem={({ item, index }) => (
        <View style={styles.bidRow}>
          <View>
            <AppText variant="bodyStrong">
              {index === 0 ? '● ' : ''}
              {formatTry(item.amount)}
            </AppText>
            <AppText variant="caption">
              {item.bidderName}
              {item.source === 'proxy' ? ' · Oto' : ''}
            </AppText>
          </View>
          <AppText variant="caption">{formatClock(item.createdAt)}</AppText>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.canvas },
  photo: { width: '100%', height: 200, borderRadius: 10 },
  proofPhoto: { width: '100%', height: 140, borderRadius: 8 },
  photoPlaceholder: {
    height: 160,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  codeBox: {
    gap: 4,
    backgroundColor: colors.soft,
  },
  codeText: {
    fontFamily: 'SourceSans3_700Bold',
    fontSize: 28,
    letterSpacing: 4,
    color: colors.ink,
  },
  timer: {
    fontFamily: 'SourceSans3_700Bold',
    fontSize: 28,
    marginTop: 4,
  },
  price: {
    fontFamily: 'SourceSans3_700Bold',
    fontSize: 28,
    color: colors.bid,
    marginTop: 4,
  },
  row: { flexDirection: 'row', gap: 8 },
  bidRow: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

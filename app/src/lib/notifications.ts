import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { formatTry } from './money';

const CHANNEL_ID = 'artir-bids';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Bildirim iznini ister ve Android bildirim kanalını kurar. İzin reddedilirse çökmez. */
export async function initNotifications(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Müzayede Teklifleri',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 200, 100, 200],
      });
    }

    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

/** Kullanıcının teklifi geçildiğinde anlık yerel bildirim gönderir. */
export async function notifyOutbid(input: {
  auctionId: string;
  title: string;
  newPrice: number;
}): Promise<void> {
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: `outbid-${input.auctionId}`,
      content: {
        title: 'Teklifiniz geçildi!',
        body: `${input.title} için güncel fiyat ${formatTry(input.newPrice)}. Yeni teklif vermek için dokunun.`,
        data: { auctionId: input.auctionId },
        ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
      },
      trigger: null,
    });
  } catch {
    // Bildirim izni yoksa uygulama sessizce devam eder; uygulama içi uyarı gösterilir.
  }
}

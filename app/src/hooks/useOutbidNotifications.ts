import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { initNotifications, notifyOutbid } from '../lib/notifications';
import { getSession } from '../lib/session';
import { supabase } from '../lib/supabase';
import { listMyBids } from '../repository/bidsRepo';

export type OutbidAlert = {
  auctionId: string;
  title: string;
  newPrice: number;
};

/**
 * Kullanıcının teklif verdiği müzayedeleri Realtime ile dinler.
 * Başka bir kullanıcı daha yüksek teklif verdiğinde anlık bildirim ve uygulama içi uyarı üretir.
 */
export function useOutbidNotifications() {
  const [alert, setAlert] = useState<OutbidAlert | null>(null);
  const myAuctionsRef = useRef<Map<string, string>>(new Map());
  const userIdRef = useRef<string | null>(null);
  const lastPushRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    let active = true;

    async function setup() {
      await initNotifications();
      const session = await getSession();
      if (!active || !session.userId) return;
      userIdRef.current = session.userId;

      try {
        const myBids = await listMyBids(session.userId);
        const map = new Map<string, string>();
        for (const b of myBids) {
          map.set(b.auction_id, b.title);
        }
        myAuctionsRef.current = map;
      } catch {
        // Ağ yoksa boş haritayla başla
      }
    }

    setup();

    const channelName = `outbid-notifications-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'bids' },
        async (payload) => {
          const row = payload.new as {
            auction_id?: string;
            bidder_id?: string;
            amount?: number;
          };
          const uid = userIdRef.current;
          if (!uid || !row.auction_id || !row.bidder_id || typeof row.amount !== 'number') {
            return;
          }

          // Kendi yeni teklifiyse takip listesine ekle
          if (row.bidder_id === uid) {
            if (!myAuctionsRef.current.has(row.auction_id)) {
              const { data } = await supabase
                .from('auctions')
                .select('title')
                .eq('id', row.auction_id)
                .maybeSingle();
              myAuctionsRef.current.set(
                row.auction_id,
                (data as { title?: string } | null)?.title ?? 'Müzayede',
              );
            }
            return;
          }

          // Başkası bizim teklif verdiğimiz bir müzayedeye yeni teklif verdiyse bildir!
          const title = myAuctionsRef.current.get(row.auction_id);
          if (!title) return;

          const info: OutbidAlert = {
            auctionId: row.auction_id,
            title,
            newPrice: row.amount,
          };
          if (active) setAlert(info);
          // 50 ardışık teklifte bildirim tepsisi dolmasın: aynı müzayede için OS bildirimi 3 sn'de bir güncellenir.
          const lastPush = lastPushRef.current.get(row.auction_id) ?? 0;
          const nowMs = Date.now();
          if (nowMs - lastPush >= 3000) {
            lastPushRef.current.set(row.auction_id, nowMs);
            await notifyOutbid(info);
          }
        },
      )
      .subscribe();

    const tapSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const auctionId = response.notification.request.content.data?.auctionId;
      if (typeof auctionId === 'string' && auctionId.length > 0) {
        router.push(`/auction/${auctionId}`);
      }
    });

    return () => {
      active = false;
      supabase.removeChannel(channel);
      tapSub.remove();
    };
  }, []);

  return {
    outbidAlert: alert,
    dismissOutbid: () => setAlert(null),
  };
}

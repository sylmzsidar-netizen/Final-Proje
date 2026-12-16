import { router, Tabs } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../src/components/ui';
import { useOutbidNotifications } from '../../src/hooks/useOutbidNotifications';
import { formatTry } from '../../src/lib/money';
import { colors, radii, spacing } from '../../src/theme';

export default function TabsLayout() {
  const { outbidAlert, dismissOutbid } = useOutbidNotifications();

  return (
    <View style={{ flex: 1 }}>
      {outbidAlert ? (
        <Pressable
          style={styles.banner}
          onPress={() => {
            const targetId = outbidAlert.auctionId;
            dismissOutbid();
            router.push(`/auction/${targetId}`);
          }}
        >
          <View style={{ flex: 1 }}>
            <AppText variant="bodyStrong" style={{ color: colors.white }}>
              Teklifiniz geçildi!
            </AppText>
            <AppText variant="caption" style={{ color: '#e2f5f2' }}>
              {outbidAlert.title} · Güncel: {formatTry(outbidAlert.newPrice)} — Yanıtlamak için dokun
            </AppText>
          </View>
          <Pressable onPress={dismissOutbid} hitSlop={8}>
            <AppText variant="bodyStrong" style={{ color: colors.white }}>
              ✕
            </AppText>
          </Pressable>
        </Pressable>
      ) : null}
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: colors.canvas },
          headerShadowVisible: false,
          headerTitleStyle: {
            fontFamily: 'SourceSans3_700Bold',
            fontSize: 17,
            color: colors.ink,
          },
          tabBarActiveTintColor: colors.ink,
          tabBarInactiveTintColor: colors.mutedSoft,
          tabBarStyle: {
            backgroundColor: colors.canvas,
            borderTopColor: colors.line,
            minHeight: 54,
          },
          tabBarIconStyle: { display: 'none' },
          tabBarLabelPosition: 'beside-icon',
          tabBarLabelStyle: {
            fontFamily: 'SourceSans3_700Bold',
            fontSize: 12.5,
          },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Keşfet', tabBarLabel: 'Keşfet' }} />
        <Tabs.Screen name="olustur" options={{ title: 'Oluştur', tabBarLabel: 'Oluştur' }} />
        <Tabs.Screen
          name="tekliflerim"
          options={{ title: 'Tekliflerim', tabBarLabel: 'Teklif' }}
        />
        <Tabs.Screen name="profil" options={{ title: 'Profil', tabBarLabel: 'Profil' }} />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.danger,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderBottomLeftRadius: radii.sm,
    borderBottomRightRadius: radii.sm,
  },
});

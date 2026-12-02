import { Tabs } from 'expo-router';
import { colors } from '../../src/theme';

export default function TabsLayout() {
  return (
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
          minHeight: 56,
        },
        tabBarLabelStyle: {
          fontFamily: 'SourceSans3_600SemiBold',
          fontSize: 11,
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
  );
}

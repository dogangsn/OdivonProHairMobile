import { Tabs } from 'expo-router';
import { TabBar } from '../../../ui/TabBar';

const ICONS = {
  today: 'today-outline',
  calendar: 'calendar-outline',
  customers: 'people-outline',
  'salon-account': 'person-circle-outline',
} as const;

export default function ProTabs() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} icons={ICONS} />}>
      <Tabs.Screen name="today" options={{ title: 'Bugün' }} />
      <Tabs.Screen name="calendar" options={{ title: 'Takvim' }} />
      <Tabs.Screen name="customers" options={{ title: 'Müşteriler' }} />
      <Tabs.Screen name="salon-account" options={{ title: 'Hesap' }} />
    </Tabs>
  );
}

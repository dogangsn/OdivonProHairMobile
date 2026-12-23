import * as WebBrowser from 'expo-web-browser';
import { View } from 'react-native';
import { config } from '../../../config';
import { useSession } from '../../../session/SessionProvider';
import { Avatar, List, ListRow, Row, Screen, Txt } from '../../../ui/components';
import { space } from '../../../ui/theme';

const ROLE_LABELS: Record<string, string> = {
  admin: 'Yönetici',
  manager: 'Müdür',
  receptionist: 'Resepsiyon',
  stylist: 'Kuaför',
  cashier: 'Kasiyer',
};

export default function SalonAccount() {
  const { staff, user, switchMode, signOut } = useSession();
  const role = staff?.isOwner ? 'Salon sahibi' : staff?.role ? ROLE_LABELS[staff.role] ?? staff.role : '-';

  return (
    <Screen>
      <Txt variant="title">Hesap</Txt>
        <Row gap={space.lg}>
          <Avatar name={staff?.tenantName ?? 'O'} size={56} />
          <View style={{ flex: 1 }}>
            <Txt variant="h2" numberOfLines={1}>
              {staff?.tenantName}
            </Txt>
            <Txt variant="caption" muted numberOfLines={1}>
              {role}
            </Txt>
            <Txt variant="caption" muted numberOfLines={1}>
              {user?.email}
            </Txt>
          </View>
        </Row>

      <List>
        <ListRow
          icon="desktop-outline"
          title="Web paneli aç"
          subtitle="Katalog, personel, kasa ve detaylı raporlar"
          onPress={() => WebBrowser.openBrowserAsync(`${config.siteUrl}/dashboard`)}
        />
        <ListRow icon="swap-horizontal" title="Müşteri moduna geç" subtitle="Başka bir salondan randevu al" onPress={() => switchMode('customer')} />
        <ListRow icon="log-out-outline" title="Çıkış yap" danger onPress={signOut} />
      </List>
    </Screen>
  );
}

import * as WebBrowser from 'expo-web-browser';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { config } from '../../../config';
import { formatPhone } from '../../../lib/phone';
import { loadProfile } from '../../../session/my-bookings';
import { useSession } from '../../../session/SessionProvider';
import { Avatar, Button, ErrorBox, List, ListRow, Panel, Row, Screen, Txt } from '../../../ui/components';
import { space } from '../../../ui/theme';

export default function Account() {
  const { user, staff, switchMode, signOut } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadProfile().then((p) => setName(p ? `${p.firstName} ${p.lastName}` : null));
    }, []),
  );

  const identity = formatPhone(user?.phoneNumber) || user?.email || '';

  return (
    <Screen>
      <Txt variant="title">Hesabım</Txt>
        <Row gap={space.lg}>
          <Avatar name={name ?? identity} size={56} />
          <View style={{ flex: 1 }}>
            <Txt variant="h2">{name ?? 'Odivon üyesi'}</Txt>
            <Txt variant="caption" muted>
              {identity}
            </Txt>
          </View>
        </Row>

      {staff ? (
        <Panel>
          <View>
            <Txt variant="caption" muted>
              Salon hesabın
            </Txt>
            <Txt variant="h3">{staff.tenantName}</Txt>
          </View>
          <Button title="Salon moduna geç" icon="swap-horizontal" onPress={() => switchMode('pro').catch((e: Error) => setError(e.message))} />
        </Panel>
      ) : null}
      <ErrorBox message={error} />

      <List>
        <ListRow icon="shield-checkmark-outline" title="Gizlilik ve KVKK" onPress={() => WebBrowser.openBrowserAsync(`${config.siteUrl}/legal/privacy`)} />
        <ListRow icon="document-text-outline" title="Kullanım koşulları" onPress={() => WebBrowser.openBrowserAsync(`${config.siteUrl}/legal/terms`)} />
        <ListRow icon="log-out-outline" title="Çıkış yap" danger onPress={signOut} />
      </List>
    </Screen>
  );
}

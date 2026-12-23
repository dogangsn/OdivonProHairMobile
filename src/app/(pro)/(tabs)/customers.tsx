import Ionicons from '@expo/vector-icons/Ionicons';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { salonApi } from '../../../api/salon';
import { formatDate, formatMoney } from '../../../lib/dates';
import { Avatar, Empty, ErrorBox, Field, List, Loading, Row, Screen, Tap, Txt } from '../../../ui/components';
import { space, useTheme } from '../../../ui/theme';

function ContactAction({ icon, onPress, label }: { icon: 'call-outline' | 'logo-whatsapp'; onPress: () => void; label: string }) {
  const t = useTheme();
  return (
    <Tap onPress={onPress} accessibilityLabel={label} style={{ width: 44, height: 48, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={22} color={t.primary} />
    </Tap>
  );
}

/** Customer search with one-tap call / WhatsApp (detail screen is plan P8). */
export default function Customers() {
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const id = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(id);
  }, [search]);

  const customers = useQuery({
    queryKey: ['customers', debounced],
    queryFn: () => salonApi.customers(debounced || undefined),
  });

  return (
    <Screen>
      <View>
        <Txt variant="title">Müşteriler</Txt>
        {customers.data ? (
          <Txt variant="caption" muted>
            {customers.data.length} kişi listeleniyor
          </Txt>
        ) : null}
      </View>
      <Field icon="search" placeholder="Ad veya telefon ara" autoCorrect={false} returnKeyType="search" value={search} onChangeText={setSearch} />
      {customers.isLoading ? <Loading /> : null}
      <ErrorBox message={customers.error instanceof Error ? customers.error.message : null} />
      {customers.data && customers.data.length === 0 ? <Empty icon="people-outline" title="Müşteri bulunamadı" /> : null}
      <List>
        {(customers.data ?? []).map((c) => {
          const name = `${c.firstName} ${c.lastName}`.trim();
          return (
            <Row key={c.id} gap={space.md} style={{ paddingVertical: space.md }}>
              <Avatar name={name} size={44} />
              <View style={{ flex: 1 }}>
                <Txt variant="h3" numberOfLines={1}>
                  {name}
                </Txt>
                <Txt variant="caption" muted numberOfLines={1}>
                  {c.totalVisits} ziyaret{c.totalSpent ? ` · ${formatMoney(c.totalSpent)}` : ''}
                </Txt>
                {c.lastVisitDate ? (
                  <Txt variant="caption" muted numberOfLines={1}>
                    Son ziyaret {formatDate(c.lastVisitDate.slice(0, 10))}
                  </Txt>
                ) : null}
              </View>
              <Row gap={0} style={{ marginRight: -10 }}>
                <ContactAction icon="call-outline" label={`${name}, ara`} onPress={() => Linking.openURL(`tel:${c.phone}`)} />
                <ContactAction
                  icon="logo-whatsapp"
                  label={`${name}, WhatsApp`}
                  onPress={() => Linking.openURL(`https://wa.me/${c.phone.replace(/\D/g, '')}`)}
                />
              </Row>
            </Row>
          );
        })}
      </List>
    </Screen>
  );
}

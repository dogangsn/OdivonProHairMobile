import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { formatDate, formatLongDate, isoDate } from '../../../lib/dates';
import { loadBookings, type SavedBooking } from '../../../session/my-bookings';
import { Button, Empty, List, Row, Screen, Segmented, Tap, Txt } from '../../../ui/components';
import { space, useTheme } from '../../../ui/theme';

/** Bookings made from this device (account-wide history needs MainApi /hair/client/appointments). */
export default function MyAppointments() {
  const router = useRouter();
  const t = useTheme();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [list, setList] = useState<SavedBooking[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadBookings().then(setList);
    }, []),
  );

  const today = isoDate(new Date());
  const shown = list
    .filter((b) => (tab === 'upcoming' ? b.date >= today : b.date < today))
    .sort((a, b) => {
      const order = (a.date + a.startTime).localeCompare(b.date + b.startTime);
      return tab === 'upcoming' ? order : -order;
    });

  return (
    <Screen>
      <Txt variant="title">Randevularım</Txt>
      <Segmented
        options={[
          { value: 'upcoming', label: 'Yaklaşan' },
          { value: 'past', label: 'Geçmiş' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {shown.length === 0 ? (
        <>
          <Empty
            icon="calendar-clear-outline"
            title={tab === 'upcoming' ? 'Yaklaşan randevun yok' : 'Geçmiş randevun yok'}
            hint="Salonunun linkini ya da QR kodunu kullanarak hemen randevu alabilirsin."
          />
          {tab === 'upcoming' ? <Button title="Randevu al" onPress={() => router.push('/home')} /> : null}
        </>
      ) : (
        <List>
          {shown.map((b) => (
            <Tap key={b.id} onPress={() => router.push({ pathname: '/booking/[slug]/[id]', params: { slug: b.slug, id: b.id } })}>
              <Row gap={space.lg} style={{ paddingVertical: space.lg }}>
                <View style={{ width: 44, alignItems: 'center' }}>
                  <Txt variant="title" color={tab === 'upcoming' ? t.primary : t.textMuted}>
                    {Number(b.date.slice(8, 10))}
                  </Txt>
                  <Txt variant="caption" muted>
                    {formatDate(b.date).split(' ')[1]}
                  </Txt>
                </View>
                <View style={{ flex: 1 }}>
                  <Txt variant="h3" numberOfLines={2}>
                    {b.salonName}
                  </Txt>
                  <Txt variant="caption" muted>
                    {formatLongDate(b.date).split(' ')[2]}, {b.startTime}
                  </Txt>
                </View>
                <Ionicons name="chevron-forward" size={18} color={t.textSubtle} />
              </Row>
            </Tap>
          ))}
        </List>
      )}
    </Screen>
  );
}

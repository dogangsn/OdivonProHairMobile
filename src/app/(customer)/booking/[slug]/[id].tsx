import Ionicons from '@expo/vector-icons/Ionicons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { publicBooking } from '../../../../api/public-booking';
import { formatLongDate, formatMoney } from '../../../../lib/dates';
import { formatPhone } from '../../../../lib/phone';
import { loadBookings, type SavedBooking } from '../../../../session/my-bookings';
import {
  ConfirmButton,
  DetailRow,
  Empty,
  ErrorBox,
  List,
  ListRow,
  Loading,
  Panel,
  Screen,
  StatusPill,
  TopBar,
  Txt,
} from '../../../../ui/components';
import { space, useTheme } from '../../../../ui/theme';

/** Live status of a booking made on this device, with cancel, call and directions. */
export default function BookingDetail() {
  const { slug, id, fresh } = useLocalSearchParams<{ slug: string; id: string; fresh?: string }>();
  const router = useRouter();
  const t = useTheme();
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState<SavedBooking | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBookings().then((list) => setSaved(list.find((b) => b.id === id) ?? null));
  }, [id]);

  const appointment = useQuery({
    queryKey: ['public', slug, 'appointment', id],
    queryFn: () => publicBooking.appointment(slug, id, saved!.token),
    enabled: !!saved,
  });
  const info = useQuery({ queryKey: ['public', slug, 'info'], queryFn: () => publicBooking.info(slug) });

  const close = () => (router.canGoBack() ? router.back() : router.replace('/my-appointments'));

  if (saved === undefined || appointment.isLoading) return <Screen top={<TopBar onBack={close} />}><Loading /></Screen>;
  if (!saved) {
    return (
      <Screen top={<TopBar onBack={close} />}>
        <Empty icon="search-outline" title="Randevu bu cihazda bulunamadı" />
      </Screen>
    );
  }

  const a = appointment.data;
  const cancellable = a && (a.status === 'pending' || a.status === 'confirmed');

  async function cancel() {
    setBusy(true);
    setError(null);
    try {
      await publicBooking.cancel(slug, id, saved!.token);
      await queryClient.invalidateQueries({ queryKey: ['public', slug, 'appointment', id] });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'İptal edilemedi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen top={<TopBar onBack={close} title={fresh ? undefined : 'Randevu'} right={a ? <StatusPill status={a.status} /> : null} />}>
      <View style={{ gap: space.xs }}>
        {fresh ? <Ionicons name="checkmark-circle" size={56} color={t.success} style={{ marginLeft: -4, marginBottom: space.sm }} /> : null}
        <Txt variant="title">{fresh ? 'Randevun alındı' : saved.salonName}</Txt>
        {fresh ? <Txt muted>{saved.salonName}</Txt> : null}
      </View>

      <ErrorBox message={appointment.error instanceof Error ? appointment.error.message : null} />
      {a ? (
        <Panel>
          <View>
            <Txt variant="h2">
              {a.startTime} - {a.endTime}
            </Txt>
            <Txt muted>
              {formatLongDate(a.date)}
              {a.staffName ? `, ${a.staffName}` : ''}
            </Txt>
          </View>
          <View style={{ height: 1, backgroundColor: t.border }} />
          {a.services.map((s) => (
            <DetailRow key={s.serviceName} label={s.serviceName} value={`${s.durationMinutes} dk`} />
          ))}
          {a.showPrices !== false ? <DetailRow strong label="Toplam" value={formatMoney(a.totalPrice)} /> : null}
        </Panel>
      ) : null}

      <List>
        {info.data?.phone ? (
          <ListRow icon="call-outline" title="Salonu ara" subtitle={formatPhone(info.data.phone)} onPress={() => Linking.openURL(`tel:${info.data!.phone}`)} />
        ) : null}
        {info.data?.address ? (
          <ListRow
            icon="navigate-outline"
            title="Yol tarifi al"
            subtitle={info.data.address}
            onPress={() => Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(info.data!.address)}`)}
          />
        ) : null}
      </List>
      <ErrorBox message={error} />
      {cancellable ? (
        <ConfirmButton title="Randevuyu iptal et" question="Randevun iptal edilsin mi?" confirmTitle="Evet, iptal et" onConfirm={cancel} loading={busy} />
      ) : null}
    </Screen>
  );
}

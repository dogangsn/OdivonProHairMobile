import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Linking, View } from 'react-native';
import { salonApi } from '../../../api/salon';
import type { AppointmentStatus } from '../../../api/types';
import { formatLongDate, formatMoney } from '../../../lib/dates';
import { formatPhone } from '../../../lib/phone';
import {
  Avatar,
  Button,
  ConfirmButton,
  DetailRow,
  ErrorBox,
  Loading,
  Panel,
  Row,
  Screen,
  StatusPill,
  TopBar,
  Txt,
  type IconName,
} from '../../../ui/components';
import { space, useTheme } from '../../../ui/theme';

/** Next status steps from each status (same flow as the web panel); the first one is the main action. */
const NEXT: Partial<Record<AppointmentStatus, { status: AppointmentStatus; label: string; icon: IconName; danger?: boolean }[]>> = {
  pending: [
    { status: 'confirmed', label: 'Onayla', icon: 'checkmark-circle' },
    { status: 'cancelled', label: 'İptal et', icon: 'close-circle-outline', danger: true },
  ],
  confirmed: [
    { status: 'checkedIn', label: 'Müşteri geldi', icon: 'log-in-outline' },
    { status: 'noShow', label: 'Gelmedi', icon: 'eye-off-outline' },
    { status: 'cancelled', label: 'İptal et', icon: 'close-circle-outline', danger: true },
  ],
  checkedIn: [{ status: 'inProgress', label: 'İşleme başla', icon: 'cut' }],
  inProgress: [{ status: 'completed', label: 'Tamamlandı', icon: 'checkmark-done' }],
};

export default function AppointmentDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const t = useTheme();
  const queryClient = useQueryClient();
  const appointment = useQuery({ queryKey: ['appointment', id], queryFn: () => salonApi.appointment(id) });
  const update = useMutation({
    mutationFn: (status: AppointmentStatus) => salonApi.setStatus(id, status),
    onSuccess: (data) => {
      queryClient.setQueryData(['appointment', id], data);
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const a = appointment.data;
  const topBar = <TopBar onBack={() => router.back()} title="Randevu" right={a ? <StatusPill status={a.status} /> : null} />;
  if (appointment.isLoading) return <Screen top={topBar}><Loading /></Screen>;
  if (!a) return <Screen top={topBar}><ErrorBox message={appointment.error instanceof Error ? appointment.error.message : 'Randevu bulunamadı.'} /></Screen>;

  const steps = NEXT[a.status] ?? [];
  const [main, ...rest] = steps;

  return (
    <Screen
      top={topBar}
      footer={
        main ? (
          <Button
            title={main.label}
            icon={main.icon}
            loading={update.isPending && update.variables === main.status}
            disabled={update.isPending}
            onPress={() => update.mutate(main.status)}
          />
        ) : null
      }
    >
      <Row gap={space.lg}>
        <Avatar name={a.customerName} size={56} />
        <View style={{ flex: 1 }}>
          <Txt variant="title">{a.customerName}</Txt>
          {a.customerPhone ? <Txt muted>{formatPhone(a.customerPhone)}</Txt> : null}
        </View>
      </Row>

      <Panel>
        <View>
          <Txt variant="h2">
            {a.startTime} - {a.endTime}
          </Txt>
          <Txt muted>
            {formatLongDate(a.date)}, {a.staffName}
          </Txt>
        </View>
        <View style={{ height: 1, backgroundColor: t.border }} />
        {a.services.map((s, i) => (
          <DetailRow key={`${s.serviceId}-${i}`} label={`${s.serviceName}, ${s.durationMinutes} dk`} value={formatMoney(s.price)} />
        ))}
        <DetailRow strong label="Toplam" value={formatMoney(a.totalPrice)} />
      </Panel>

      {a.notes ? (
        <View style={{ gap: space.xs }}>
          <Txt variant="h3">Müşteri notu</Txt>
          <Txt>{a.notes}</Txt>
        </View>
      ) : null}

      {a.customerPhone ? (
        <Row gap={space.md}>
          <Button title="Ara" icon="call-outline" variant="secondary" onPress={() => Linking.openURL(`tel:${a.customerPhone}`)} style={{ flex: 1 }} />
          <Button
            title="WhatsApp"
            icon="logo-whatsapp"
            variant="secondary"
            onPress={() => Linking.openURL(`https://wa.me/${a.customerPhone.replace(/\D/g, '')}`)}
            style={{ flex: 1 }}
          />
        </Row>
      ) : null}

      <ErrorBox message={update.error instanceof Error ? update.error.message : null} />
      {rest.map((step) =>
        step.danger ? (
          <ConfirmButton
            key={step.status}
            title="Randevuyu iptal et"
            question="Bu randevu iptal edilsin mi?"
            confirmTitle="Evet, iptal et"
            loading={update.isPending && update.variables === step.status}
            disabled={update.isPending}
            onConfirm={() => update.mutate(step.status)}
          />
        ) : (
          <Button
            key={step.status}
            title={step.label}
            icon={step.icon}
            variant="secondary"
            loading={update.isPending && update.variables === step.status}
            disabled={update.isPending}
            onPress={() => update.mutate(step.status)}
          />
        ),
      )}
    </Screen>
  );
}

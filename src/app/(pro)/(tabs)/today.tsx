import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { RefreshControl, View } from 'react-native';
import { salonApi } from '../../../api/salon';
import { AppointmentRow } from '../../../components/AppointmentRow';
import { formatLongDate, formatMoney, isoDate } from '../../../lib/dates';
import { useSession } from '../../../session/SessionProvider';
import { Avatar, Empty, ErrorBox, FeaturePanel, List, Loading, Row, Screen, SectionHeader, Tap, Txt } from '../../../ui/components';
import { brand, space, useTheme } from '../../../ui/theme';

/** One of the small numbers under the day's revenue. */
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexShrink: 1 }}>
      <Txt variant="h2" color={brand.onNavy}>
        {value}
      </Txt>
      <Txt variant="caption" color={brand.onNavyMuted}>
        {label}
      </Txt>
    </View>
  );
}

function nowHm(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Salon home: today's numbers (owner / manager) and today's timeline (stylists see their own). */
export default function Today() {
  const t = useTheme();
  const router = useRouter();
  const { staff, user } = useSession();
  const today = isoDate(new Date());
  const canSeeMoney = staff?.isOwner || staff?.role === 'admin' || staff?.role === 'manager';

  const dashboard = useQuery({ queryKey: ['dashboard'], queryFn: () => salonApi.dashboard(), enabled: !!canSeeMoney });
  const appointments = useQuery({
    queryKey: ['appointments', today, today],
    queryFn: () => salonApi.appointments({ from: today, to: today }),
  });

  const list = (appointments.data ?? []).slice().sort((a, b) => a.startTime.localeCompare(b.startTime));
  const active = list.filter((a) => a.status !== 'cancelled' && a.status !== 'noShow');
  const now = nowHm();
  const next = active.find((a) => a.endTime >= now && a.status !== 'completed');
  const refreshing = appointments.isRefetching || dashboard.isRefetching;

  const d = dashboard.data;
  const daySummary =
    active.length > 0 ? `Bugün ${active.length} randevun var${next ? `, sıradaki ${next.startTime}` : ''}.` : 'Bugün için randevu yok.';

  return (
    <Screen
      refreshControl={
        <RefreshControl
          tintColor={t.primary}
          colors={[t.primary]}
          refreshing={refreshing}
          onRefresh={() => {
            appointments.refetch();
            if (canSeeMoney) dashboard.refetch();
          }}
        />
      }
    >
      <Row gap={space.lg}>
        <View style={{ flex: 1 }}>
          <Txt variant="title" numberOfLines={1}>
            {staff?.tenantName ?? 'Bugün'}
          </Txt>
          <Txt muted>{formatLongDate(today)}</Txt>
        </View>
        <Tap onPress={() => router.push('/salon-account')} accessibilityLabel="Hesap">
          <Avatar name={staff?.tenantName ?? user?.email ?? 'O'} size={48} />
        </Tap>
      </Row>

      {canSeeMoney ? (
        <FeaturePanel>
          <Txt variant="caption" color={brand.onNavyMuted}>
            Bugünkü ciro
          </Txt>
          <Txt variant="kpi" color={brand.onNavy} fit style={{ marginRight: 104 }}>
            {d ? formatMoney(d.todayRevenue) : '—'}
          </Txt>
          <Row gap={space.md} style={{ marginTop: space.xxl, alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <Stat label="Randevu" value={d ? String(d.todayAppointments) : '—'} />
            <Stat label="Onay bekleyen" value={d ? String(d.pendingAppointments) : '—'} />
            <Stat label="Müşteri" value={d ? String(d.totalCustomers) : '—'} />
          </Row>
        </FeaturePanel>
      ) : null}

      <View style={{ gap: space.xs }}>
        <SectionHeader title="Bugünün akışı" action="Takvimi aç" onAction={() => router.push('/calendar')} />
        {appointments.data && list.length > 0 ? <Txt muted>{daySummary}</Txt> : null}
      </View>
      {appointments.isLoading ? <Loading /> : null}
      <ErrorBox message={appointments.error instanceof Error ? appointments.error.message : null} />
      {appointments.data && list.length === 0 ? (
        <Empty icon="calendar-clear-outline" title="Bugün randevu yok" hint="Online randevu linkini paylaşarak boş saatlerini doldurabilirsin." />
      ) : null}
      <List>
        {list.map((a) => (
          <AppointmentRow key={a.id} appointment={a} highlight={a.id === next?.id} />
        ))}
      </List>
    </Screen>
  );
}

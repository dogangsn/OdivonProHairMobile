import { useRouter } from 'expo-router';
import { View } from 'react-native';
import type { Appointment } from '../api/types';
import { Row, StatusPill, Tap, Txt } from '../ui/components';
import { radius, space, useTheme } from '../ui/theme';

/** One line of the day's schedule: time, customer, service and staff, status. `highlight` marks the next one. */
export function AppointmentRow({ appointment: a, highlight }: { appointment: Appointment; highlight?: boolean }) {
  const router = useRouter();
  const t = useTheme();
  const over = a.status === 'completed' || a.status === 'cancelled' || a.status === 'noShow';
  return (
    <Tap
      onPress={() => router.push({ pathname: '/appointment/[id]', params: { id: a.id } })}
      accessibilityLabel={`${a.startTime}, ${a.customerName}`}
      style={{
        marginHorizontal: -space.md,
        paddingHorizontal: space.md,
        paddingVertical: space.lg,
        borderRadius: radius.md,
        backgroundColor: highlight ? t.primarySoft : 'transparent',
      }}
    >
      <Row gap={space.md} style={{ alignItems: 'flex-start' }}>
        <View style={{ width: 52 }}>
          <Txt variant="h3" muted={over}>
            {a.startTime}
          </Txt>
          <Txt variant="caption" muted>
            {a.endTime}
          </Txt>
        </View>
        <View style={{ flex: 1 }}>
          <Txt variant="h3" numberOfLines={1} muted={over}>
            {a.customerName}
          </Txt>
          <Txt variant="caption" muted numberOfLines={2}>
            {a.services.map((s) => s.serviceName).join(', ')} · {a.staffName}
          </Txt>
        </View>
        <StatusPill status={a.status} />
      </Row>
    </Tap>
  );
}

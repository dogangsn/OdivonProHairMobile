import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { salonApi } from '../../../api/salon';
import { AppointmentRow } from '../../../components/AppointmentRow';
import { DayStrip } from '../../../components/DayStrip';
import { addDays, formatLongDate, isoDate } from '../../../lib/dates';
import { Button, Empty, ErrorBox, List, Loading, Row, Screen, Txt } from '../../../ui/components';

/** Day strip for the next two weeks and that day's timeline (a staff-column grid is plan P4). */
export default function Calendar() {
  const todayIso = isoDate(new Date());
  const [date, setDate] = useState(todayIso);
  const days = useMemo(() => Array.from({ length: 21 }, (_, i) => addDays(new Date(), i - 3)), []);

  const appointments = useQuery({
    queryKey: ['appointments', date, date],
    queryFn: () => salonApi.appointments({ from: date, to: date }),
  });
  const list = (appointments.data ?? []).slice().sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <View style={{ flexShrink: 1 }}>
          <Txt variant="title">Takvim</Txt>
          <Txt variant="caption" muted>
            {formatLongDate(date)}{appointments.data ? ` · ${list.length} randevu` : ''}
          </Txt>
        </View>
        {date !== todayIso ? <Button title="Bugüne dön" variant="secondary" compact onPress={() => setDate(todayIso)} /> : null}
      </Row>
      <DayStrip days={days} value={date} onChange={setDate} />
      {appointments.isLoading ? <Loading /> : null}
      <ErrorBox message={appointments.error instanceof Error ? appointments.error.message : null} />
      {appointments.data && list.length === 0 ? <Empty icon="calendar-clear-outline" title="Bu gün randevu yok" /> : null}
      <List>
        {list.map((a) => (
          <AppointmentRow key={a.id} appointment={a} />
        ))}
      </List>
    </Screen>
  );
}

import Ionicons from '@expo/vector-icons/Ionicons';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { publicBooking } from '../../../api/public-booking';
import type { PublicService } from '../../../api/types';
import { DayStrip } from '../../../components/DayStrip';
import { addDays, formatDate, formatLongDate, formatMoney, isoDate } from '../../../lib/dates';
import { formatPhone } from '../../../lib/phone';
import { loadProfile, saveBooking, saveProfile } from '../../../session/my-bookings';
import { useSession } from '../../../session/SessionProvider';
import {
  Avatar,
  Button,
  Chip,
  DetailRow,
  Empty,
  ErrorBox,
  Field,
  List,
  Loading,
  Panel,
  Row,
  Screen,
  Steps,
  Tap,
  TopBar,
  Txt,
} from '../../../ui/components';
import { font, radius, space, useTheme } from '../../../ui/theme';

type Step = 'services' | 'staff' | 'time' | 'contact';
const STEPS: Step[] = ['services', 'staff', 'time', 'contact'];
const STEP_TITLES: Record<Step, string> = {
  services: 'Hizmetini seç',
  staff: 'Kimden olsun?',
  time: 'Gün ve saat',
  contact: 'Son kontrol',
};
const DAYS_AHEAD = 21;

/** Checkbox square at the end of a service row. */
function CheckMark({ checked }: { checked: boolean }) {
  const t = useTheme();
  return (
    <View
      style={{
        width: 26,
        height: 26,
        borderRadius: radius.sm,
        borderWidth: 2,
        borderColor: checked ? t.primary : t.borderStrong,
        backgroundColor: checked ? t.primary : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {checked ? <Ionicons name="checkmark" size={18} color={t.onPrimary} /> : null}
    </View>
  );
}

function StaffRow({ name, detail, icon, onPress }: { name: string; detail?: string; icon?: 'people-outline'; onPress: () => void }) {
  const t = useTheme();
  return (
    <Tap onPress={onPress} accessibilityLabel={name}>
      <Row gap={space.lg} style={{ paddingVertical: space.lg }}>
        {icon ? (
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: t.surfaceMuted, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={icon} size={22} color={t.textMuted} />
          </View>
        ) : (
          <Avatar name={name} size={48} />
        )}
        <View style={{ flex: 1 }}>
          <Txt variant="h3">{name}</Txt>
          {detail ? (
            <Txt variant="caption" muted numberOfLines={1}>
              {detail}
            </Txt>
          ) : null}
        </View>
        <Ionicons name="chevron-forward" size={18} color={t.textSubtle} />
      </Row>
    </Tap>
  );
}

/** Online booking wizard on the public booking API: services → staff → time → contact. */
export default function SalonBooking() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const t = useTheme();
  const { user } = useSession();

  const [step, setStep] = useState<Step>('services');
  const [category, setCategory] = useState<string | null>(null);
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [staffId, setStaffId] = useState<string | undefined>();
  const [staffName, setStaffName] = useState<string | null>(null);
  const [date, setDate] = useState(isoDate(new Date()));
  const [time, setTime] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [notes, setNotes] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const phone = user?.phoneNumber ?? '';

  useEffect(() => {
    loadProfile().then((p) => {
      if (p) {
        setFirstName(p.firstName);
        setLastName(p.lastName);
      }
    });
  }, []);

  const info = useQuery({ queryKey: ['public', slug, 'info'], queryFn: () => publicBooking.info(slug) });
  const services = useQuery({ queryKey: ['public', slug, 'services'], queryFn: () => publicBooking.services(slug) });
  const staff = useQuery({
    queryKey: ['public', slug, 'staff', serviceIds],
    queryFn: () => publicBooking.staff(slug, serviceIds),
    enabled: step !== 'services' && serviceIds.length > 0,
  });
  const slots = useQuery({
    queryKey: ['public', slug, 'slots', date, serviceIds, staffId],
    queryFn: () => publicBooking.slots(slug, date, serviceIds, staffId),
    enabled: step === 'time',
  });

  const showPrices = info.data?.onlineBookingShowPrices ?? info.data?.showPrices ?? true;
  const chosen = useMemo(() => (services.data ?? []).filter((s) => serviceIds.includes(s.id)), [services.data, serviceIds]);
  const total = chosen.reduce((sum, s) => sum + s.price, 0);
  const minutes = chosen.reduce((sum, s) => sum + s.durationMinutes, 0);

  const categories = useMemo(() => [...new Set((services.data ?? []).map((s) => s.categoryName || 'Diğer'))], [services.data]);
  const visibleServices = useMemo(
    () => (services.data ?? []).filter((s: PublicService) => !category || (s.categoryName || 'Diğer') === category),
    [services.data, category],
  );

  const days = useMemo(() => {
    const workDays = info.data?.workDays;
    return Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(new Date(), i)).filter(
      (d) => !workDays || workDays.length === 0 || workDays.includes(d.getDay()),
    );
  }, [info.data?.workDays]);

  const slotGroups = useMemo(() => {
    const groups: { label: string; items: string[] }[] = [
      { label: 'Sabah', items: [] },
      { label: 'Öğleden sonra', items: [] },
      { label: 'Akşam', items: [] },
    ];
    for (const s of slots.data ?? []) {
      const h = Number(s.slice(0, 2));
      groups[h < 12 ? 0 : h < 17 ? 1 : 2].items.push(s);
    }
    return groups.filter((g) => g.items.length > 0);
  }, [slots.data]);

  const stepIndex = STEPS.indexOf(step);

  function back() {
    if (stepIndex === 0) router.back();
    else setStep(STEPS[stepIndex - 1]);
  }

  async function submit() {
    if (!firstName.trim() || !lastName.trim()) {
      setError('Ad ve soyadını gir.');
      return;
    }
    if (!time) return;
    setBusy(true);
    setError(null);
    try {
      if (info.data?.requireBookingOtp && !otpSent) {
        await publicBooking.requestOtp(slug, phone);
        setOtpSent(true);
        setBusy(false);
        return;
      }
      await saveProfile({ firstName: firstName.trim(), lastName: lastName.trim() });
      const appointment = await publicBooking.book(slug, {
        serviceIds,
        staffId,
        date,
        startTime: time,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone,
        notes: notes.trim() || undefined,
        otpCode: otpSent ? otp : undefined,
      });
      await saveBooking({
        slug,
        id: appointment.id,
        token: appointment.token,
        salonName: info.data ? `${info.data.tenantName}${info.data.branchName ? ` · ${info.data.branchName}` : ''}` : slug,
        date: appointment.date,
        startTime: appointment.startTime,
        savedAt: new Date().toISOString(),
      });
      router.replace({ pathname: '/booking/[slug]/[id]', params: { slug, id: appointment.id, fresh: '1' } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Randevu alınamadı.');
      setBusy(false);
    }
  }

  const shell = (body: React.ReactNode, footer?: React.ReactNode) => (
    <Screen top={<TopBar onBack={back} title={info.data?.tenantName} />} footer={footer}>
      {body}
    </Screen>
  );

  if (info.isLoading) return shell(<Loading label="Salon yükleniyor" />);
  if (info.error || !info.data) {
    return shell(
      <>
        <Empty icon="storefront-outline" title="Salon bulunamadı" hint="Linki kontrol edip tekrar dene." />
        <ErrorBox message={info.error instanceof Error ? info.error.message : null} />
      </>,
    );
  }
  const salon = info.data;
  if (salon.onlineBookingEnabled === false) {
    return shell(
      <Empty icon="call-outline" title="Bu salon şu an online randevu almıyor" hint={`Randevu için salonu arayabilirsin: ${salon.phone}`} />,
    );
  }

  const summary = (
    <View style={{ flex: 1 }}>
      <Txt variant="caption" muted>
        {step === 'time' && time ? `${formatDate(date)}, ${time}` : `${chosen.length} hizmet, ${minutes} dk`}
      </Txt>
      {showPrices ? <Txt variant="h2">{formatMoney(total)}</Txt> : <Txt variant="h3">{staffName ?? 'Randevu'}</Txt>}
    </View>
  );

  const footer =
    step === 'services' && serviceIds.length > 0 ? (
      <Row gap={space.lg}>{summary}<Button title="Devam" onPress={() => setStep('staff')} style={{ minWidth: 140 }} /></Row>
    ) : step === 'time' && time ? (
      <Row gap={space.lg}>{summary}<Button title="Devam" onPress={() => setStep('contact')} style={{ minWidth: 140 }} /></Row>
    ) : step === 'contact' ? (
      <Button
        title={salon.requireBookingOtp && !otpSent ? 'Doğrulama kodu gönder' : 'Randevuyu onayla'}
        onPress={submit}
        loading={busy}
      />
    ) : undefined;

  return shell(
    <>
      <View style={{ gap: space.lg }}>
        <Steps count={STEPS.length} current={stepIndex} />
        <Txt variant="title">{STEP_TITLES[step]}</Txt>
      </View>

      {step === 'services' ? (
        <Row gap={space.md} style={{ alignItems: 'flex-start' }}>
          <Avatar name={salon.tenantName} size={48} />
          <View style={{ flex: 1 }}>
            {salon.branchName ? <Txt variant="h3">{salon.branchName}</Txt> : null}
            <Txt variant="caption" muted>
              {salon.address}
            </Txt>
            <Txt variant="caption" muted>
              Çalışma saatleri {salon.workDayStart} - {salon.workDayEnd}
            </Txt>
          </View>
        </Row>
      ) : null}

      {step === 'services' && (
        <>
          {categories.length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.xl, flexGrow: 0 }} contentContainerStyle={{ gap: space.sm, paddingHorizontal: space.xl }}>
              <Chip label="Tümü" selected={!category} onPress={() => setCategory(null)} />
              {categories.map((c) => (
                <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
              ))}
            </ScrollView>
          ) : null}
          {services.isLoading ? <Loading /> : null}
          <List>
            {visibleServices.map((s) => {
              const selected = serviceIds.includes(s.id);
              return (
                <Tap
                  key={s.id}
                  onPress={() => setServiceIds((ids) => (selected ? ids.filter((id) => id !== s.id) : [...ids, s.id]))}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: selected }}
                >
                  <Row gap={space.lg} style={{ paddingVertical: space.lg }}>
                    <View style={{ flex: 1 }}>
                      <Txt variant="h3">{s.name}</Txt>
                      <Txt variant="caption" muted>
                        {s.durationMinutes} dk
                      </Txt>
                    </View>
                    {showPrices ? <Txt variant="bodyStrong">{formatMoney(s.price)}</Txt> : null}
                    <CheckMark checked={selected} />
                  </Row>
                </Tap>
              );
            })}
          </List>
        </>
      )}

      {step === 'staff' && (
        <>
          {staff.isLoading ? <Loading /> : null}
          <List>
            <StaffRow
              name="Fark etmez"
              detail="En erken boş saati olan uzman"
              icon="people-outline"
              onPress={() => { setStaffId(undefined); setStaffName(null); setStep('time'); }}
            />
            {(staff.data ?? []).map((p) => (
              <StaffRow
                key={p.id}
                name={p.name}
                detail={p.specialties?.join(', ')}
                onPress={() => { setStaffId(p.id); setStaffName(p.name); setStep('time'); }}
              />
            ))}
          </List>
        </>
      )}

      {step === 'time' && (
        <>
          <DayStrip days={days} value={date} onChange={(iso) => { setDate(iso); setTime(null); }} />
          {slots.isLoading ? <Loading label="Boş saatler aranıyor" /> : null}
          <ErrorBox message={slots.error instanceof Error ? slots.error.message : null} />
          {slots.data && slots.data.length === 0 ? (
            <Empty icon="calendar-clear-outline" title="Bu gün boş saat yok" hint="Başka bir gün seçmeyi dene." />
          ) : null}
          {slotGroups.map((g) => (
            <View key={g.label} style={{ gap: space.md }}>
              <Txt variant="h3">{g.label}</Txt>
              <View style={styles.slotGrid}>
                {g.items.map((s) => {
                  const selected = s === time;
                  return (
                    <View key={s} style={styles.slotCell}>
                      <Tap
                        onPress={() => setTime(s)}
                        accessibilityState={{ selected }}
                        style={[styles.slot, { backgroundColor: selected ? t.primary : t.surfaceMuted }]}
                      >
                        <Text maxFontSizeMultiplier={1.3} style={{ fontFamily: font.semibold, fontSize: 16, color: selected ? t.onPrimary : t.text }}>
                          {s}
                        </Text>
                      </Tap>
                    </View>
                  );
                })}
              </View>
            </View>
          ))}
        </>
      )}

      {step === 'contact' && time && (
        <>
          <Panel>
            <View>
              <Txt variant="h2">
                {formatLongDate(date)}, {time}
              </Txt>
              <Txt muted>
                {minutes} dk{staffName ? `, ${staffName}` : ''}
              </Txt>
            </View>
            <View style={{ height: 1, backgroundColor: t.border }} />
            {chosen.map((s) => (
              <DetailRow key={s.id} label={s.name} value={showPrices ? formatMoney(s.price) : `${s.durationMinutes} dk`} />
            ))}
            {showPrices ? <DetailRow strong label="Toplam" value={formatMoney(total)} /> : null}
          </Panel>
          <Row gap={space.md}>
            <View style={{ flex: 1 }}>
              <Field label="Ad" value={firstName} onChangeText={setFirstName} autoComplete="given-name" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Soyad" value={lastName} onChangeText={setLastName} autoComplete="family-name" />
            </View>
          </Row>
          <Field label="Telefon" value={formatPhone(phone)} editable={false} />
          <Field label="Salona not (isteğe bağlı)" value={notes} onChangeText={setNotes} placeholder="Örn. saçım omuz hizasında" />
          {otpSent ? (
            <Field
              label="SMS ile gelen kod"
              keyboardType="number-pad"
              maxLength={6}
              value={otp}
              onChangeText={(v) => setOtp(v.replace(/\D/g, ''))}
              autoComplete="sms-otp"
              textContentType="oneTimeCode"
            />
          ) : null}
          <ErrorBox message={error} />
        </>
      )}
    </>,
    footer,
  );
}

const styles = StyleSheet.create({
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', margin: -4 },
  slotCell: { width: '25%', padding: 4 },
  slot: { minHeight: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});

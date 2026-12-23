import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Platform, View } from 'react-native';
import { formatLongDate, isoDate, slugFromLink } from '../../../lib/dates';
import { loadBookings, loadProfile, type SavedBooking } from '../../../session/my-bookings';
import {
  Avatar,
  Button,
  ErrorBox,
  FeaturePanel,
  Field,
  List,
  Row,
  Screen,
  SectionHeader,
  Tap,
  TextLink,
  Txt,
} from '../../../ui/components';
import { brand, space } from '../../../ui/theme';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 6) return 'İyi geceler';
  if (h < 12) return 'Günaydın';
  if (h < 18) return 'İyi günler';
  return 'İyi akşamlar';
}

/**
 * Customer home. First release: a salon is opened from its booking link or QR code
 * ("salon bul" search arrives with the MainApi discovery endpoints).
 */
export default function CustomerHome() {
  const router = useRouter();
  const [link, setLink] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [bookings, setBookings] = useState<SavedBooking[]>([]);
  const [name, setName] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadBookings().then(setBookings);
      loadProfile().then((p) => setName(p?.firstName ?? null));
    }, []),
  );

  const today = isoDate(new Date());
  const next = useMemo(
    () =>
      bookings
        .filter((b) => b.date >= today)
        .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))[0],
    [bookings, today],
  );
  const salons = useMemo(() => {
    const seen = new Map<string, SavedBooking>();
    for (const b of bookings) if (!seen.has(b.slug)) seen.set(b.slug, b);
    return [...seen.values()].slice(0, 6);
  }, [bookings]);

  function openLink() {
    const slug = slugFromLink(link);
    if (!slug) {
      setError('Salonun randevu linkini (hair.odivon.com/r/...) yapıştırın.');
      return;
    }
    setError(null);
    router.push({ pathname: '/salon/[slug]', params: { slug } });
  }

  return (
    <Screen>
      <Row gap={space.lg}>
        <View style={{ flex: 1 }}>
          <Txt muted>{greeting()}</Txt>
          <Txt variant="title" numberOfLines={1}>
            {name ?? 'Hoş geldin'}
          </Txt>
        </View>
        <Tap onPress={() => router.push('/account')} accessibilityLabel="Hesabım">
          <Avatar name={name ?? 'O'} size={48} />
        </Tap>
      </Row>

      {next ? (
        <Tap
          onPress={() => router.push({ pathname: '/booking/[slug]/[id]', params: { slug: next.slug, id: next.id } })}
          accessibilityLabel={`Yaklaşan randevu, ${next.salonName}, ${formatLongDate(next.date)} ${next.startTime}`}
        >
          <FeaturePanel>
            <Txt variant="caption" color={brand.onNavyMuted}>
              Yaklaşan randevun
            </Txt>
            <Txt variant="kpi" color={brand.onNavy}>
              {next.startTime}
            </Txt>
            <Txt color={brand.onNavy}>{formatLongDate(next.date)}</Txt>
            <Row style={{ marginTop: space.xl, paddingTop: space.lg, borderTopWidth: 1, borderColor: brand.navyLine }}>
              <Txt variant="h3" color={brand.onNavy} numberOfLines={1} style={{ flex: 1 }}>
                {next.salonName}
              </Txt>
              <Ionicons name="arrow-forward" size={20} color={brand.purple} />
            </Row>
          </FeaturePanel>
        </Tap>
      ) : (
        <FeaturePanel>
          <Txt variant="title" color={brand.onNavy} style={{ marginRight: 96 }}>
            Sıradaki tıraşın ne zaman?
          </Txt>
          <Txt color={brand.onNavyMuted} style={{ marginTop: space.xxl }}>
            Salonunun QR kodunu okut ya da randevu linkini yapıştır, boş saatleri gör.
          </Txt>
        </FeaturePanel>
      )}

      {salons.length > 0 ? (
        <View style={{ gap: space.sm }}>
          <SectionHeader title="Salonların" />
          <List>
            {salons.map((s) => (
              <Row key={s.slug} gap={space.md} style={{ paddingVertical: space.md }}>
                <Avatar name={s.salonName} size={44} />
                <Txt variant="h3" numberOfLines={2} style={{ flex: 1 }}>
                  {s.salonName}
                </Txt>
                <TextLink title="Randevu al" onPress={() => router.push({ pathname: '/salon/[slug]', params: { slug: s.slug } })} />
              </Row>
            ))}
          </List>
        </View>
      ) : null}

      <View style={{ gap: space.md }}>
        <SectionHeader title={salons.length > 0 ? 'Başka bir salon aç' : 'Salonunu aç'} />
        {Platform.OS !== 'web' ? <Button title="QR kodu okut" icon="qr-code-outline" onPress={() => router.push('/scan')} /> : null}
        <Row gap={space.sm}>
          <View style={{ flex: 1 }}>
            <Field
              icon="link-outline"
              placeholder="Randevu linkini yapıştır"
              autoCapitalize="none"
              autoCorrect={false}
              value={link}
              onChangeText={setLink}
              onSubmitEditing={openLink}
            />
          </View>
          <Button title="Aç" variant="secondary" onPress={openLink} />
        </Row>
        <ErrorBox message={error} />
        <Txt variant="caption" muted>
          Yakınındaki salonları arama özelliği yakında geliyor.
        </Txt>
      </View>
    </Screen>
  );
}

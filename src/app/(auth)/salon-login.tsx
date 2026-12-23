import * as WebBrowser from 'expo-web-browser';
import { sendPasswordResetEmail } from 'firebase/auth';
import { useState } from 'react';
import { config } from '../../config';
import { auth } from '../../lib/firebase';
import { authErrorMessage, useSession } from '../../session/SessionProvider';
import { AuthShell } from '../../ui/AuthShell';
import { Button, ErrorBox, Field, InfoBox, Row, TextLink, Txt } from '../../ui/components';

/** Salon owner / staff sign-in with the same e-mail and password as the web panel. */
export default function SalonLogin() {
  const { signInSalon } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function resetPassword() {
    setError(null);
    setInfo(null);
    if (!email.trim()) {
      setError('Şifre sıfırlama bağlantısı için önce e-posta adresinizi yazın.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfo('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.');
    } catch (e) {
      setError(authErrorMessage(e));
    }
  }

  async function submit() {
    if (!email.trim() || !password) {
      setError('E-posta ve şifrenizi girin.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await signInSalon(email, password);
    } catch (e) {
      setError(authErrorMessage(e));
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Salon girişi" subtitle="Web panelinde kullandığınız e-posta ve şifreyle girin.">
      <Field
        label="E-posta"
        icon="mail-outline"
        placeholder="ornek@salon.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="username"
        value={email}
        onChangeText={setEmail}
      />
      <Field
        label="Şifre"
        icon="lock-closed-outline"
        placeholder="••••••••"
        secure
        autoComplete="current-password"
        textContentType="password"
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={submit}
        trailing={<TextLink title="Şifremi unuttum" onPress={resetPassword} />}
      />
      <ErrorBox message={error} />
      <InfoBox message={info} />
      <Button title="Giriş yap" onPress={submit} loading={busy} />
      <Row gap={4} style={{ flexWrap: 'wrap' }}>
        <Txt variant="caption" muted>
          Salonunuz henüz kayıtlı değil mi?
        </Txt>
        <TextLink title="Ücretsiz kaydedin" onPress={() => WebBrowser.openBrowserAsync(`${config.siteUrl}/auth/register`)} />
      </Row>
    </AuthShell>
  );
}

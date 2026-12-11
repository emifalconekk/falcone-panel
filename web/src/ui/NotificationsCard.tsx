import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Icon } from './Icon';
import { useToast } from './Toast';

function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const raw = atob(base64url.replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/** Web Push works on iPhone only from the installed app (Add to Home Screen). */
export function NotificationsCard() {
  const supported = typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window;
  const [on, setOn] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!supported) return;
    void navigator.serviceWorker.ready.then((reg) => reg.pushManager.getSubscription()).then((sub) => setOn(Boolean(sub)));
  }, [supported]);

  async function enable() {
    try {
      if ((await Notification.requestPermission()) !== 'granted') return toast('Sin permiso para avisos.');
      const { publicKey } = await api<{ publicKey: string }>('/push/key');
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) });
      await api('/push/subscriptions', { method: 'POST', body: JSON.stringify(sub.toJSON()) });
      setOn(true);
      toast('Avisos activados.');
    } catch {
      toast('No se pudieron activar los avisos.');
    }
  }

  return (
    <div className="card">
      <div className="kicker"><Icon name="bell" small />Avisos</div>
      {!supported ? (
        <div className="mut">En iPhone, agregá el panel a la pantalla de inicio y abrilo desde ahí para activar avisos.</div>
      ) : on ? (
        <div className="mut">Activados: análisis de cada corrida y resumen del domingo.</div>
      ) : (
        <button type="button" className="btn" onClick={enable}><Icon name="bell" />Activar avisos</button>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { api, ApiError, useApi } from '../lib/api';
import { Icon } from '../ui/Icon';
import { Empty, Screen } from '../ui/Screen';

type Message = { id: number; role: 'user' | 'assistant'; text: string; at: string };
type ThreadData = { id: string; title: string; messages: Message[] };

/** Opens a new thread (free, about a planned session, a request, or a week) and replaces the URL with it. */
export function NewThread() {
  const navigate = useNavigate();
  const { week } = useParams();
  const [params] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const body = week ? { kind: 'week', weekStart: week } : { kind: params.get('sesion') ? 'session' : 'free', sessionId: params.get('sesion'), request: params.get('pedido') };
    api<{ id: string }>('/threads', { method: 'POST', body: JSON.stringify(body) })
      .then(({ id }) => navigate(`/chat/${id}`, { replace: true }))
      .catch((e: unknown) => setError(e instanceof ApiError && e.status === 503 ? 'La IA todavía no está conectada.' : 'No se pudo abrir la charla.'));
  }, [navigate, params, week]);
  return <Screen title="Charla" back><Empty>{error ?? 'Abriendo…'}</Empty></Screen>;
}

export function Thread() {
  const { id } = useParams();
  const { data, error, reload } = useApi<ThreadData>(`/threads/${id}`);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);

  // Braces matter: newer browsers return a promise from scrollIntoView, and React would call it as cleanup.
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [data, pending]);

  async function send() {
    const text = draft.trim();
    if (!text || pending) return;
    setDraft('');
    setPending(text);
    setFailed(null);
    try {
      await api(`/threads/${id}/messages`, { method: 'POST', body: JSON.stringify({ text }) });
      reload();
    } catch (e) {
      setFailed(e instanceof ApiError && e.status === 503 ? 'La IA todavía no está conectada.' : 'No llegó. Probá de nuevo.');
      setDraft(text);
    } finally {
      setPending(null);
    }
  }

  return (
    <Screen title={data?.title ?? 'Charla'} back>
      {!data && <Empty>{error ? 'Sin conexión.' : 'Cargando…'}</Empty>}
      <div className="chatlog">
        {data?.messages.map((m) => (
          <div key={m.id} className={m.role === 'user' ? 'bub me' : 'bub bot'} style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>
        ))}
        {pending && (
          <>
            <div className="bub me">{pending}</div>
            <div className="bub bot" aria-label="El coach está escribiendo">…</div>
          </>
        )}
        {failed && <div className="err" role="alert">{failed}</div>}
        <div ref={end} />
      </div>
      <form className="composer" onSubmit={(e) => { e.preventDefault(); void send(); }}>
        <textarea rows={1} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Escribí o dictá" aria-label="Mensaje" />
        <button type="submit" className="btn icon pri" aria-label="Enviar" disabled={!draft.trim() || Boolean(pending)}><Icon name="send" /></button>
      </form>
    </Screen>
  );
}

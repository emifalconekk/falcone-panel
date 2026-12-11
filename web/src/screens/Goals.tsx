import { useState } from 'react';
import { parseDuration, type GoalView } from '@panel/core';
import { api, ApiError, useApi } from '../lib/api';
import { clock, num, shortDate } from '../lib/format';
import { Icon } from '../ui/Icon';
import { Screen } from '../ui/Screen';
import { useToast } from '../ui/Toast';

const DISTANCES = [
  { m: 5000, label: '5K' },
  { m: 10000, label: '10K' },
  { m: 21097.5, label: 'Media' },
];

export function Goals() {
  const { data, reload } = useApi<GoalView[]>('/goals');
  const [distance, setDistance] = useState(5000);
  const [time, setTime] = useState('');
  const [date, setDate] = useState('');
  const [surface, setSurface] = useState<'street' | 'treadmill'>('street');
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  async function add() {
    const targetSec = parseDuration(time);
    if (targetSec === null || !date) return setError('Poné un tiempo como 21:00 y una fecha.');
    try {
      await api('/goals', { method: 'POST', body: JSON.stringify({ kind: 'race', distanceM: distance, targetSec, date, surface }) });
      setTime('');
      setError(null);
      reload();
      toast('Meta agregada.');
    } catch (e) {
      setError(e instanceof ApiError ? 'Revisá los datos.' : 'Sin conexión.');
    }
  }

  async function remove(g: GoalView) {
    await api(`/goals/${g.id}`, { method: 'DELETE' });
    reload();
    toast('Meta borrada.');
  }

  return (
    <Screen title="Metas" back>
      <div className="card list">
        {(data ?? []).map((g) => (
          <div className="act" key={g.id}>
            <div className="aico"><Icon name={g.kind === 'wake' ? 'sun' : 'flag'} /></div>
            <div className="ab">
              <div className="an">{g.label}</div>
              <div className="am">
                {g.date && shortDate(g.date)}
                {g.targetSec !== null && ` · ${clock(g.targetSec)}`}
                {g.vdotNeeded !== null && ` · VDOT ${num(g.vdotNeeded, 1)}`}
              </div>
            </div>
            <button type="button" className="chip" aria-label={`Borrar meta ${g.label}`} onClick={() => remove(g)}><Icon name="trash" small /></button>
          </div>
        ))}
        {data?.length === 0 && <div className="act mut">Sin metas.</div>}
      </div>
      <form className="card" onSubmit={(e) => { e.preventDefault(); void add(); }}>
        <div className="kicker"><Icon name="flag" small />Nueva meta de carrera</div>
        <div className="seg" role="radiogroup" aria-label="Distancia">
          {DISTANCES.map((d) => <span key={d.m} role="radio" aria-checked={distance === d.m} className={distance === d.m ? 'on' : undefined} onClick={() => setDistance(d.m)}>{d.label}</span>)}
        </div>
        <div className="row" style={{ gap: 8, marginTop: 10 }}>
          <input className="input" inputMode="numeric" placeholder="Tiempo (21:00)" aria-label="Tiempo objetivo" value={time} onChange={(e) => setTime(e.target.value)} />
          <input className="input" type="date" aria-label="Fecha" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="seg" role="radiogroup" aria-label="Dónde" style={{ marginTop: 10 }}>
          <span role="radio" aria-checked={surface === 'street'} className={surface === 'street' ? 'on' : undefined} onClick={() => setSurface('street')}>Calle</span>
          <span role="radio" aria-checked={surface === 'treadmill'} className={surface === 'treadmill' ? 'on' : undefined} onClick={() => setSurface('treadmill')}>Cinta</span>
        </div>
        {error && <div className="err" role="alert">{error}</div>}
        <div className="btns"><button type="submit" className="btn pri">Agregar meta</button></div>
      </form>
    </Screen>
  );
}

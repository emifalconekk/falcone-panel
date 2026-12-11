import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { Icon } from './Icon';

type Props = { title: string; kicker?: string; back?: boolean; action?: ReactNode; children?: ReactNode };

export function Screen({ title, kicker, back = false, action, children }: Props) {
  const navigate = useNavigate();
  return (
    <section>
      {back && (
        <button type="button" className="back" onClick={() => navigate(-1)}>
          <Icon name="chev" /> Atrás
        </button>
      )}
      <header className="top">
        <div>
          {kicker && <div className="d">{kicker}</div>}
          <h1>{title}</h1>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="card mut">{children}</div>;
}

import { Link } from 'react-router';
import { Icon } from '../ui/Icon';
import { Empty, Screen } from '../ui/Screen';

export function Today() {
  const gear = (
    <Link to="/ajustes" className="cbtn" aria-label="Ajustes">
      <Icon name="gear" />
    </Link>
  );
  return (
    <Screen title="Hoy" action={gear}>
      <Empty>Todavía no hay datos sincronizados.</Empty>
    </Screen>
  );
}

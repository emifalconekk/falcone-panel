import { Route, Routes } from 'react-router';
import { Calendar } from './screens/Calendar';
import { Chats } from './screens/Chats';
import { Progress } from './screens/Progress';
import { Settings } from './screens/Settings';
import { Sleep } from './screens/Sleep';
import { Today } from './screens/Today';
import { TabBar } from './ui/TabBar';

export function App() {
  return (
    <>
      <div className="glow" aria-hidden="true"><i /><i /><i /></div>
      <main>
        <Routes>
          <Route path="/" element={<Today />} />
          <Route path="/calendario" element={<Calendar />} />
          <Route path="/chat" element={<Chats />} />
          <Route path="/progreso" element={<Progress />} />
          <Route path="/sueno" element={<Sleep />} />
          <Route path="/ajustes" element={<Settings />} />
          <Route path="*" element={<Today />} />
        </Routes>
      </main>
      <TabBar />
    </>
  );
}

import { Route, Routes } from 'react-router';
import { Activities } from './screens/Activities';
import { Calendar } from './screens/Calendar';
import { Chats } from './screens/Chats';
import { Goals } from './screens/Goals';
import { Progress } from './screens/Progress';
import { Settings } from './screens/Settings';
import { Sleep } from './screens/Sleep';
import { NewThread, Thread } from './screens/Thread';
import { Today } from './screens/Today';
import { TabBar } from './ui/TabBar';
import { ToastProvider } from './ui/Toast';

export function App() {
  return (
    <ToastProvider>
      <div className="glow" aria-hidden="true"><i /><i /><i /></div>
      <main>
        <Routes>
          <Route path="/" element={<Today />} />
          <Route path="/calendario" element={<Calendar />} />
          <Route path="/chat" element={<Chats />} />
          <Route path="/chat/nueva" element={<NewThread />} />
          <Route path="/chat/semana/:week" element={<NewThread />} />
          <Route path="/chat/:id" element={<Thread />} />
          <Route path="/progreso" element={<Progress />} />
          <Route path="/sueno" element={<Sleep />} />
          <Route path="/ajustes" element={<Settings />} />
          <Route path="/ajustes/metas" element={<Goals />} />
          <Route path="/actividades" element={<Activities />} />
          <Route path="*" element={<Today />} />
        </Routes>
      </main>
      <TabBar />
    </ToastProvider>
  );
}

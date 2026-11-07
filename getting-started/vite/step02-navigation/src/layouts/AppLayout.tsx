import { Outlet } from 'onekijs';
import TopBar from '../components/TopBar';

export default function AppLayout() {
  return (
    <>
      <TopBar />
      <main className="container">
        {/* The page that matches the URL is rendered here */}
        <Outlet />
      </main>
    </>
  );
}

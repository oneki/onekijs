import { Outlet } from 'onekijs';
import { Dashboard, DashboardBody, DashboardHeader, DashboardLeft, Notifications, padding } from 'onekijs-ui';
import styled from 'styled-components';
import SideNav from '../components/SideNav';
import TopBar from '../components/TopBar';

const Content = styled.main`
  ${padding('xl')}
`;

export default function AppLayout() {
  return (
    <Dashboard>
      {/* The header stays visible on every size of screen */}
      <DashboardHeader height="60px" collapse={false} floating={false}>
        <TopBar />
      </DashboardHeader>
      <DashboardLeft width="220px">
        <SideNav />
      </DashboardLeft>
      <DashboardBody>
        <Content>
          {/* The page that matches the URL is rendered here */}
          <Outlet />
        </Content>
        {/* Displays the notifications of these topics. The login page displays its own errors (topic login-error) */}
        <Notifications topics={['success', 'info', 'warning', 'error']} />
      </DashboardBody>
    </Dashboard>
  );
}

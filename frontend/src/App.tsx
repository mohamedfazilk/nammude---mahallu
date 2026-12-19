import {
  BarChart3,
  Bell,
  Calendar,
  ClipboardList,
  CreditCard,
  FileText,
  Home,
  LayoutDashboard,
  Receipt,
  Settings,
  UserCircle2,
  UserCog,
  Users,
  Wallet,
} from 'lucide-react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { LanguageProvider } from './i18n/LanguageContext';
import { PortalLayout, type PortalNavItem } from './layouts/PortalLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminAnnouncementsPage } from './pages/admin/AdminAnnouncementsPage';
import { AdminCommitteePage } from './pages/admin/AdminCommitteePage';
import { AdminContributionsPage } from './pages/admin/AdminContributionsPage';
import { AdminEventsPage } from './pages/admin/AdminEventsPage';
import { AdminFamiliesPage } from './pages/admin/AdminFamiliesPage';
import { AdminMembersPage } from './pages/admin/AdminMembersPage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminRequestsPage } from './pages/admin/AdminRequestsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { LoginPage } from './pages/auth/LoginPage';
import { MemberDashboardPage } from './pages/member/MemberDashboardPage';
import { MyContributionsPage } from './pages/member/MyContributionsPage';
import { MyFamilyPage } from './pages/member/MyFamilyPage';
import { MyProfilePage } from './pages/member/MyProfilePage';
import { MyReceiptsPage } from './pages/member/MyReceiptsPage';
import { MyRequestsPage } from './pages/member/MyRequestsPage';
import { AboutPage } from './pages/public/AboutPage';
import { AnnouncementsPage } from './pages/public/AnnouncementsPage';
import { CommitteePage } from './pages/public/CommitteePage';
import { ContactPage } from './pages/public/ContactPage';
import { EventsPage } from './pages/public/EventsPage';
import { HomePage } from './pages/public/HomePage';
import { PrayerTimingsPage } from './pages/public/PrayerTimingsPage';

const memberNavItems: PortalNavItem[] = [
  { path: '/member', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  { path: '/member/family', label: 'My Family', icon: <Users size={18} /> },
  { path: '/member/contributions', label: 'Contributions', icon: <Wallet size={18} /> },
  { path: '/member/receipts', label: 'Receipts', icon: <Receipt size={18} /> },
  { path: '/member/requests', label: 'My Requests', icon: <FileText size={18} /> },
  { path: '/member/profile', label: 'My Profile', icon: <UserCircle2 size={18} /> },
];

const adminNavItems: PortalNavItem[] = [
  { path: '/admin', label: 'Overview', icon: <LayoutDashboard size={18} /> },
  { path: '/admin/families', label: 'Families', icon: <Home size={18} /> },
  { path: '/admin/members', label: 'Members', icon: <Users size={18} /> },
  { path: '/admin/contributions', label: 'Contributions', icon: <Wallet size={18} /> },
  { path: '/admin/payments', label: 'Payments', icon: <CreditCard size={18} /> },
  { path: '/admin/requests', label: 'Service Requests', icon: <ClipboardList size={18} /> },
  { path: '/admin/announcements', label: 'Announcements', icon: <Bell size={18} /> },
  { path: '/admin/events', label: 'Events', icon: <Calendar size={18} /> },
  { path: '/admin/committee', label: 'Committee', icon: <UserCog size={18} /> },
  { path: '/admin/reports', label: 'Reports', icon: <BarChart3 size={18} /> },
  { path: '/admin/settings', label: 'Settings', icon: <Settings size={18} /> },
];

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/committee" element={<CommitteePage />} />
              <Route path="/prayer-timings" element={<PrayerTimingsPage />} />
              <Route path="/announcements" element={<AnnouncementsPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
            </Route>

            <Route
              path="/member"
              element={
                <ProtectedRoute allowedRoles={['MEMBER', 'ADMIN', 'SUPER_ADMIN']}>
                  <PortalLayout
                    portalTitle="Member Portal"
                    portalSubtitle="Nammude Mahallu · Household Access"
                    navItems={memberNavItems}
                  />
                </ProtectedRoute>
              }
            >
              <Route index element={<MemberDashboardPage />} />
              <Route path="family" element={<MyFamilyPage />} />
              <Route path="contributions" element={<MyContributionsPage />} />
              <Route path="receipts" element={<MyReceiptsPage />} />
              <Route path="requests" element={<MyRequestsPage />} />
              <Route path="profile" element={<MyProfilePage />} />
            </Route>

            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                  <PortalLayout
                    portalTitle="Admin Portal"
                    portalSubtitle="Nammude Mahallu · Committee Office"
                    navItems={adminNavItems}
                  />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminOverviewPage />} />
              <Route path="families" element={<AdminFamiliesPage />} />
              <Route path="members" element={<AdminMembersPage />} />
              <Route path="contributions" element={<AdminContributionsPage />} />
              <Route path="payments" element={<AdminPaymentsPage />} />
              <Route path="requests" element={<AdminRequestsPage />} />
              <Route path="announcements" element={<AdminAnnouncementsPage />} />
              <Route path="events" element={<AdminEventsPage />} />
              <Route path="committee" element={<AdminCommitteePage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

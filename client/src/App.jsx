import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './context/AuthContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminRoute from './components/AdminRoute';

const Home = lazy(() => import('./pages/Home'));
const Seasons = lazy(() => import('./pages/Seasons'));
const Standings = lazy(() => import('./pages/Standings'));
const Matches = lazy(() => import('./pages/Matches'));
const TeamDetails = lazy(() => import('./pages/TeamDetails'));
const TeamsIndexPage = lazy(() => import('./pages/TeamsIndexPage'));
const MatchDetails = lazy(() => import('./pages/MatchDetails'));
const JoinLeague = lazy(() => import('./pages/JoinLeague'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminSeasons = lazy(() => import('./pages/admin/AdminSeasons'));
const AdminSeasonTeams = lazy(() => import('./pages/admin/AdminSeasonTeams'));
const AdminSeasonCompetition = lazy(() => import('./pages/admin/AdminSeasonCompetition'));
const AdminSquad = lazy(() => import('./pages/admin/AdminSquad'));
const AdminTeams = lazy(() => import('./pages/admin/AdminTeams'));
const AdminTeamPlayers = lazy(() => import('./pages/admin/AdminTeamPlayers'));
const AdminMatchDetails = lazy(() => import('./pages/admin/AdminMatchDetails'));
const AdminSettingsIndex = lazy(() => import('./pages/admin/AdminSettingsIndex'));
const AdminTeamRequests = lazy(() => import('./pages/admin/AdminTeamRequests'));
const AdminSponsorRequests = lazy(() => import('./pages/admin/AdminSponsorRequests'));
const AdminNews = lazy(() => import('./pages/admin/AdminNews'));
const AdminSponsors = lazy(() => import('./pages/admin/AdminSponsors'));
const AdminRules = lazy(() => import('./pages/admin/AdminRules'));
const PlayerDetails = lazy(() => import('./pages/PlayerDetails'));
const PlayersIndexPage = lazy(() => import('./pages/PlayersIndexPage'));
const News = lazy(() => import('./pages/News'));
const NewsDetails = lazy(() => import('./pages/NewsDetails'));
const FreeAgents = lazy(() => import('./pages/FreeAgents'));
const Register = lazy(() => import('./pages/Register'));
const UserManagement = lazy(() => import('./pages/admin/UserManagement'));
const Rules = lazy(() => import('./pages/Rules'));
const SeasonStandingsPage = lazy(() => import('./pages/season/SeasonStandingsPage'));
const SeasonBracketPage = lazy(() => import('./pages/season/SeasonBracketPage'));
const SeasonMatchesPage = lazy(() => import('./pages/season/SeasonMatchesPage'));
const SeasonTeamsPage = lazy(() => import('./pages/season/SeasonTeamsPage'));
const SeasonScorersPage = lazy(() => import('./pages/season/SeasonScorersPage'));

// President Pages
const PresidentRoute = lazy(() => import('./components/PresidentRoute'));
const PresidentDashboard = lazy(() => import('./pages/president/PresidentDashboard'));
const MatchConvocatoria = lazy(() => import('./pages/president/MatchConvocatoria'));
const Incidencias = lazy(() => import('./pages/president/Incidencias'));
const AdminIncidencias = lazy(() => import('./pages/admin/AdminIncidencias'));
const TicketChat = lazy(() => import('./pages/TicketChat'));

const PageLoading = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh', color: 'var(--primary)' }}>
    Cargando...
  </div>
);

const NavbarWrapper = () => {
  const location = useLocation();
  if (location.pathname.startsWith('/admin') && location.pathname !== '/admin') return null;
  return <Navbar />;
};

const FooterWrapper = () => {
  const location = useLocation();
  if (location.pathname.startsWith('/admin')) return null;
  return <Footer />;
};

const App = () => {
  return (
    <HelmetProvider>
      <AuthProvider>
        <Router>
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <NavbarWrapper />
            <main style={{ flex: 1, padding: '2rem 0' }}>
              <Suspense fallback={<PageLoading />}>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/seasons" element={<Seasons />} />
                    <Route path="/season/:id" element={<Navigate to="standings" replace />} />
                    <Route path="/season/:id/standings" element={<SeasonStandingsPage />} />
                    <Route path="/season/:id/bracket" element={<SeasonBracketPage />} />
                    <Route path="/season/:id/matches" element={<SeasonMatchesPage />} />
                    <Route path="/season/:id/teams" element={<SeasonTeamsPage />} />
                    <Route path="/season/:id/scorers" element={<SeasonScorersPage />} />
                    <Route path="/join" element={<JoinLeague />} />
                    <Route path="/standings" element={<Standings />} />
                    <Route path="/matches" element={<Matches />} />
                    <Route path="/match/:id" element={<MatchDetails />} />
                    <Route path="/teams" element={<Navigate to="/seasons" replace />} />
                    <Route path="/equipos" element={<TeamsIndexPage />} />
                    <Route path="/team/:id" element={<TeamDetails />} />
                    <Route path="/jugadores" element={<PlayersIndexPage />} />
                    <Route path="/player/:id" element={<PlayerDetails />} />
                    <Route path="/news" element={<News />} />
                    <Route path="/news/:id" element={<NewsDetails />} />
                    <Route path="/market" element={<FreeAgents />} />
                    <Route path="/rules" element={<Rules />} />

                    <Route path="/login" element={<AdminLogin />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/admin" element={<AdminLogin />} />

                    <Route element={<PresidentRoute />}>
                        <Route path="/president/dashboard" element={<PresidentDashboard />} />
                        <Route path="/president/match/:id/convocatoria" element={<MatchConvocatoria />} />
                        <Route path="/president/incidencias" element={<Incidencias />} />
                        <Route path="/president/incidencias/:id" element={<TicketChat />} />
                    </Route>

                    <Route element={<AdminRoute />}>
                      <Route path="/admin/dashboard" element={<AdminDashboard />} />
                      <Route path="/admin/users" element={<UserManagement />} />
                      <Route path="/admin/seasons" element={<AdminSeasons />} />
                      <Route path="/admin/season/:id" element={<Navigate to="teams" replace />} />
                      <Route path="/admin/season/:id/teams" element={<AdminSeasonTeams />} />
                      <Route path="/admin/season/:id/competition" element={<AdminSeasonCompetition />} />
                      <Route path="/admin/season/:id/team/:teamId" element={<AdminSquad />} />
                      <Route path="/admin/teams" element={<AdminTeams />} />
                      <Route path="/admin/team/:id/players" element={<AdminTeamPlayers />} />
                      <Route path="/admin/match/:id" element={<AdminMatchDetails />} />
                      <Route path="/admin/settings" element={<AdminSettingsIndex />} />
                      <Route path="/admin/settings/team-requests" element={<AdminTeamRequests />} />
                      <Route path="/admin/settings/sponsor-requests" element={<AdminSponsorRequests />} />
                       <Route path="/admin/news" element={<AdminNews />} />
                       <Route path="/admin/incidencias" element={<AdminIncidencias />} />
                       <Route path="/admin/incidencias/:id" element={<TicketChat />} />
                       <Route path="/admin/sponsors" element={<AdminSponsors />} />
                      <Route path="/admin/rules" element={<AdminRules />} />
                    </Route>
                </Routes>
              </Suspense>
            </main>
            <FooterWrapper />
          </div>
        </Router>
      </AuthProvider>
    </HelmetProvider>
  );
};

export default App;

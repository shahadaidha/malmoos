import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { StoreProvider, useStore } from './store'
import { ToastProvider } from './components/ui'
import { AppShell, roleMeta } from './components/Shell'
import { AuthPage, OnboardingChildPage, SchoolRegisterPage, SignupPage } from './pages/Auth'
import { ChildHome, ChildProjects } from './pages/child/ChildHome'
import { NewProject } from './pages/NewProject'
import { ProjectExecution } from './pages/ProjectExecution'
import { AchievementTree, BadgesCabinet, TreeProjectDetail } from './pages/TreePages'
import { StoryStatusPage, StoryWriter } from './pages/StoryPages'
import { ChildDashboard, EncouragePage, FamilyHome, LinkSchoolPage, ParentApprovalPage } from './pages/Family'
import { AdminDashboard, FacultyPage, InviteCodesPage } from './pages/SchoolAdmin'
import { ReviewDetailPage, ReviewListPage } from './pages/SchoolReview'
import { ArticlePage, NewspaperPage } from './pages/Newspaper'

function RequireAuth() {
  const { state } = useStore()
  if (!state.session) return <Navigate to="/" replace />
  return <AppShell />
}

function RoleHomeRedirect() {
  const { state } = useStore()
  if (!state.session) return <Navigate to="/" replace />
  return <Navigate to={roleMeta[state.session].home} replace />
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
      <StoreProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<AuthPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/onboarding/child" element={<OnboardingChildPage />} />
            <Route path="/school/register" element={<SchoolRegisterPage />} />

            <Route element={<RequireAuth />}>
              <Route path="/child" element={<ChildHome />} />
              <Route path="/child/new" element={<NewProject />} />
              <Route path="/child/projects" element={<ChildProjects />} />
              <Route path="/child/project/:projectId" element={<ProjectExecution />} />
              <Route path="/child/project/:projectId/story" element={<StoryWriter />} />
              <Route path="/child/published/:articleId" element={<StoryStatusPage />} />
              <Route path="/child/tree" element={<AchievementTree />} />
              <Route path="/child/tree/:projectId" element={<TreeProjectDetail />} />
              <Route path="/child/badges" element={<BadgesCabinet />} />

              <Route path="/family" element={<FamilyHome />} />
              <Route path="/family/encourage/:projectId" element={<EncouragePage />} />
              <Route path="/family/child/:childId" element={<ChildDashboard />} />
              <Route path="/family/link-school" element={<LinkSchoolPage />} />
              <Route path="/family/approval/:articleId" element={<ParentApprovalPage />} />

              <Route path="/school" element={<AdminDashboard />} />
              <Route path="/school/faculty" element={<FacultyPage />} />
              <Route path="/school/codes" element={<InviteCodesPage />} />
              <Route path="/school/review" element={<ReviewListPage />} />
              <Route path="/school/review/:articleId" element={<ReviewDetailPage />} />

              <Route path="/school/newspaper" element={<NewspaperPage />} />
              <Route path="/school/newspaper/:articleId" element={<ArticlePage />} />
            </Route>

            <Route path="*" element={<RoleHomeRedirect />} />
          </Routes>
        </ToastProvider>
      </StoreProvider>
    </BrowserRouter>
  )
}

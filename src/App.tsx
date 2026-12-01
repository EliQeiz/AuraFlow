import { lazy, Suspense, useEffect } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { Footer } from "./components/layout/Footer";
import { Navbar } from "./components/layout/Navbar";
import { ProtectedRoute } from "./components/shared/ProtectedRoute";
import { StatePanel } from "./components/ui/StatePanel";
import { Legal } from "./pages/Legal";
import { useAuth } from "./context/AuthContext";

const MotionHome = lazy(() => import("./pages/MotionHome"));
const MotionLibrary = lazy(() => import("./pages/MotionLibrary"));
const MotionPreview = lazy(() => import("./pages/MotionPreview"));
const MotionBrief = lazy(() => import("./pages/MotionBrief"));
const AfcPlatform = lazy(() => import("./pages/AfcPlatform"));
const Services = lazy(() => import("./pages/Services"));
const Solutions = lazy(() => import("./pages/Solutions"));
const SolutionDetail = lazy(() => import("./pages/SolutionDetail"));
const Templates = lazy(() => import("./pages/Templates"));
const TemplateDetail = lazy(() => import("./pages/TemplateDetail"));
const About = lazy(() => import("./pages/About"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Pricing = lazy(() => import("./pages/Pricing"));
const Contact = lazy(() => import("./pages/Contact"));
const Login = lazy(() => import("./pages/Auth/Login"));
const Register = lazy(() => import("./pages/Auth/Register"));
const ForgotPassword = lazy(() => import("./pages/Auth/ForgotPassword"));
const DashboardLayout = lazy(() => import("./pages/Dashboard/DashboardLayout"));
const DashboardHome = lazy(() => import("./pages/Dashboard/DashboardHome"));
const MyProjects = lazy(() => import("./pages/Dashboard/MyProjects"));
const MyTemplates = lazy(() => import("./pages/Dashboard/MyTemplates"));
const NewRequest = lazy(() => import("./pages/Dashboard/NewRequest"));
const Messages = lazy(() => import("./pages/Dashboard/Messages"));
const Activity = lazy(() => import("./pages/Dashboard/Activity"));
const DesignStudio = lazy(() => import("./pages/Dashboard/DesignStudio"));
const AdminConsole = lazy(() => import("./pages/Dashboard/AdminConsole"));
const Settings = lazy(() => import("./pages/Dashboard/Settings"));
const NotFound = lazy(() => import("./pages/NotFound"));
const BusinessSystems = lazy(() => import("./pages/Dashboard/BusinessSystems"));
const BusinessCenterWorkspace = lazy(
  () => import("./pages/Dashboard/BusinessCenterWorkspace"),
);
const BusinessSite = lazy(() => import("./pages/BusinessSite"));
const BusinessCenter = lazy(() => import("./pages/BusinessCenter"));
const Labs = lazy(() => import("./pages/Labs"));
const ResearchWorkspace = lazy(() => import("./pages/ResearchWorkspace"));

function PublicLayout() {
  const { hash, pathname, search } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => {
      document
        .getElementById(hash.slice(1))
        ?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, pathname, search]);
  return (
    <>
      <a className="pf-skip-link" href="#main-content">
        Skip to main content
      </a>
      <Navbar />
      <div id="main-content" tabIndex={-1}>
        <Outlet />
      </div>
      <Footer />
    </>
  );
}
function AdminOnly() {
  const { admin } = useAuth();
  return admin ? <AdminConsole /> : <Navigate to="/dashboard" replace />;
}
export default function App() {
  const location = useLocation();
  useEffect(() => {
    if (!location.pathname.startsWith("/studio") && !location.hash)
      window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);
  return (
    <Suspense fallback={<StatePanel loading />}>
      <Routes>
        <Route path="/afc/*" element={<AfcPlatform />} />
        <Route
          path="/"
          element={
            import.meta.env.VITE_APP_ONLY === "true" ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <MotionHome />
            )
          }
        />
        <Route path="/showcase" element={<MotionLibrary />} />
        <Route path="/showcase/:slug" element={<MotionPreview />} />
        <Route path="/start-project" element={<MotionBrief />} />
        <Route element={<PublicLayout />}>
          <Route path="/services" element={<Services />} />
          <Route path="/solutions" element={<Solutions />} />
          <Route path="/labs" element={<Labs />} />
          <Route path="/labs/:slug" element={<Labs />} />
          <Route path="/work" element={<Labs />} />
          <Route path="/work/:slug" element={<Labs />} />
          <Route path="/work/:slug/workspace" element={<ResearchWorkspace />} />
          <Route path="/business-center" element={<BusinessCenter />} />
          <Route path="/solutions/:slug" element={<SolutionDetail />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/templates/:slug" element={<TemplateDetail />} />
          <Route path="/portfolio" element={<Navigate to="/work" replace />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/about" element={<About />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Legal kind="Privacy Policy" />} />
          <Route path="/terms" element={<Legal kind="Terms" />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/b/:id" element={<BusinessSite />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
          path="/studio"
          element={
            <ProtectedRoute>
              <DesignStudio />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <Navigate to="/dashboard/admin" replace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quote"
          element={
            <Navigate
              to={`/dashboard/requests/new${location.search}`}
              replace
            />
          }
        />
        <Route
          path="/app/*"
          element={
            <Navigate
              to={`/dashboard${location.pathname.slice(4)}${location.search}`}
              replace
            />
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route
            path="projects"
            element={<Navigate to="/dashboard/requests" replace />}
          />
          <Route path="requests" element={<MyProjects />} />
          <Route path="requests/new" element={<NewRequest />} />
          <Route path="requests/:id" element={<MyProjects />} />
          <Route path="messages" element={<Messages />} />
          <Route path="activity" element={<Activity />} />
          <Route
            path="studio"
            element={<Navigate to={`/studio${location.search}`} replace />}
          />
          <Route
            path="design-studio"
            element={<Navigate to={`/studio${location.search}`} replace />}
          />
          <Route path="businesses" element={<BusinessSystems />} />
          <Route path="business-center" element={<BusinessCenterWorkspace />} />
          <Route path="afc" element={<Navigate to="/afc/learn" replace />} />
          <Route path="templates" element={<MyTemplates />} />
          <Route path="admin" element={<AdminOnly />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

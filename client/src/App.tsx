import {
  useState,
  createContext,
  useContext,
  useMemo,
  useEffect,
  lazy,
  Suspense,
} from "react";

// Admin System Pages
const SystemSettings = lazy(() => import("./pages/admin/system/SystemSettings"));
const SystemNotifications = lazy(() => import("./pages/admin/system/SystemNotifications"));
const GlobalSearch = lazy(() => import("./pages/admin/system/GlobalSearch"));
const ActivityLogs = lazy(() => import("./pages/admin/system/ActivityLogs"));

import { Toaster, toast, Toast } from "react-hot-toast";
import { io } from "socket.io-client";
import { url } from "./baseUrl";
import { BrandIconOnly } from "./components/BrandLogo";
import { GoogleAnalyticsTracker } from "./components/GoogleAnalyticsTracker";

const Navbar = lazy(() => import("./components/Navbar"));
const LandingNavbar = lazy(() => import("./components/LandingNavbar"));
const CareerProfileWizard = lazy(() => import("./components/CareerProfileWizard"));
const AuthModal = lazy(() => import("./components/AuthModal").then(m => ({ default: m.AuthModal })));
const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const AdminPlaceholder = lazy(() => import("./pages/admin/AdminPlaceholder"));
const Blogs = lazy(() => import('./pages/Blogs'));
const BlogView = lazy(() => import('./pages/BlogView'));
const Comparisons = lazy(() => import('./pages/Comparisons'));
const ComparisonView = lazy(() => import('./pages/ComparisonView'));

const UnAuthHome = lazy(() => import("./pages/UnAuthHome"));
const AboutUs = lazy(() => import("./pages/AboutUs"));
const Community = lazy(() => import("./pages/Community"));
const CommunityFeed = lazy(() => import("./pages/Home"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const AuthRedirect = lazy(() => import("./pages/AuthRedirect"));
const Post = lazy(() => import("./pages/Post"));
const Notifications = lazy(() => import("./pages/Notifications"));
const User = lazy(() => import("./pages/User"));
const Profile = lazy(() => import("./pages/Profile"));
const Write = lazy(() => import("./pages/Write"));
const SignIn = lazy(() => import("./pages/SignIn"));
const LearnCatalog = lazy(() => import("./pages/LearnCatalog"));
const LearnDashboard = lazy(() => import("./pages/LearnDashboard"));
const InterviewPrepDashboard = lazy(() => import("./pages/InterviewPrepDashboard"));
const RoadmapDashboard = lazy(() => import("./pages/RoadmapDashboard"));
const RoadmapViewer = lazy(() => import("./pages/RoadmapViewer"));
const PathLessonViewer = lazy(() => import("./pages/PathLessonViewer"));
const Newsletter = lazy(() => import("./pages/Newsletter"));
const NowDevCard = lazy(() => import("./pages/NowDevCard"));
const Collaborate = lazy(() => import("./pages/Collaborate"));
const StartupsUnder = lazy(() => import("./pages/StartupsUnder"));
const SearchResults = lazy(() => import("./pages/SearchResults"));
const GlobalSearchResults = lazy(() => import("./pages/GlobalSearchResults"));
const Suggestions = lazy(() => import("./pages/Suggestions"));
const VerifyCertificate = lazy(() => import("./pages/VerifyCertificate"));
const AdminCertificates = lazy(() => import("./pages/admin/AdminCertificates"));
const CertificateStudio = lazy(() => import("./pages/admin/CertificateStudio"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminContent = lazy(() => import("./pages/admin/AdminContent"));
const AdminInterviews = lazy(() => import("./pages/admin/AdminInterviews"));
const AdminInterviewModules = lazy(() => import("./pages/admin/AdminInterviewModules"));
const AdminInterviewUploads = lazy(() => import("./pages/admin/AdminInterviewUploads"));
const AdminInterviewVouchers = lazy(() => import("./pages/admin/AdminInterviewVouchers"));
const AdminInterviewsData = lazy(() => import("./pages/admin/AdminInterviewsData"));
const InterviewExperiences = lazy(() => import("./pages/InterviewExperiences"));
const InterviewExperienceDetail = lazy(() => import("./pages/InterviewExperienceDetail"));
const SubmitInterviewExperience = lazy(() => import("./pages/SubmitInterviewExperience"));
const Projects = lazy(() => import("./pages/Projects").then(m => ({ default: m.Projects })));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail").then(m => ({ default: m.ProjectDetail })));
const AIInterviewWizard = lazy(() => import("./pages/ai-interview/AIInterviewWizard").then(m => ({ default: m.AIInterviewWizard })));
const NotFound = lazy(() => import("./pages/NotFound"));
const CopilotAdmin = lazy(() => import("./pages/admin/CopilotAdmin"));

// AI Module Pages
const AIDashboard = lazy(() => import("./pages/ai/AIDashboard"));
const AILearningCompanion = lazy(() => import("./pages/ai/AILearningCompanion"));
const AIRoadmapBuilder = lazy(() => import("./pages/ai/AIRoadmapBuilder"));

// Static Info Pages
const HelpCenter = lazy(() => import("./pages/StaticInfoPages").then(m => ({ default: m.HelpCenter })));
const Terms = lazy(() => import("./pages/Terms"));
const Privacy = lazy(() => import("./pages/Privacy"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const Contact = lazy(() => import("./pages/Contact"));
const Careers = lazy(() => import("./pages/Careers"));
const CareerDetail = lazy(() => import("./pages/CareerDetail"));
const ApplyJob = lazy(() => import("./pages/ApplyJob"));
import { Routes, Route, Outlet, Navigate, useLocation, useParams } from "react-router-dom";

function RoadmapRedirect() {
  const { slug } = useParams();
  return <Navigate to={slug ? `/paths/${slug}` : '/paths'} replace />;
}
import { useAuth } from "./contexts/Auth";
import ProtectedRoute from "./router/Authentication";
import { AuthModalProvider } from "./contexts/AuthModalContext";
import AdminGuard from "./router/AdminGuard";
export const DEFAULT_IMG =
  "https://api.dicebear.com/7.x/adventurer/svg?seed=NowScripts";

type AppContextType = {
  hideNavbar(val: boolean): void;
  handleToast(message: string): void;
  socket: any;
};

const Context = createContext<AppContextType>({
  hideNavbar: () => {},
  handleToast: () => {},
  socket: null,
});

export function useAppContext() {
  return useContext(Context);
}

function PublicLayout({ notificationsCount }: { notificationsCount: number }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  
  // Hide navbar on course content pages (/learn/:categorySlug/:lessonSlug)
  // But NOT on /learn catalog page itself
  const isCourseContent = location.pathname.startsWith('/learn/') && location.pathname.split('/').length > 2;

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#090909] text-gray-900 dark:text-[#F5F5F5] font-sans selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950 relative transition-colors duration-200">
      {!isCourseContent && (
        <Suspense fallback={<div className="h-16" />}>
          {isAuthenticated ? (
            <Navbar notificationsCount={notificationsCount} />
          ) : (
            <LandingNavbar notificationsCount={notificationsCount} />
          )}
        </Suspense>
      )}
      <div className="flex-1 flex flex-col">
        <Outlet />
      </div>
    </div>
  );
}

function AppLayout({ notificationsCount }: { notificationsCount: number }) {
  return (
    <div className="flex flex-col h-screen bg-white dark:bg-[#090909] text-gray-900 dark:text-[#F5F5F5] font-sans selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950 transition-colors duration-200">
      <Suspense fallback={<div className="h-16" />}>
        <Navbar notificationsCount={notificationsCount} />
      </Suspense>
      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}

export default function App() {
  const { user, isLoading, isAuthenticated, authError, retryAuth } = useAuth();
  const [notificationsCount, setNotificationsCount] = useState(0);
  const socket = useMemo(() => io(url, { autoConnect: false }), []);

  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.userAgent === "ReactSnap") return;
    const onError = () => console.error("Socket connection failed.");
    socket.on("connect_error", onError);
    socket.connect();
    return () => { socket.off("connect_error", onError); socket.disconnect(); };
  }, [socket]);

  useEffect(() => {
    if (!user?._id) return;
    const start = () => {
      socket.emit("start", { userId: user._id });
      socket.emit("checkNotifications", { userId: user._id });
    };
    const onCount = ({ count }: { count: number }) => setNotificationsCount(count);
    const onNotification = (have: boolean) => {
      if (have) {
        setNotificationsCount(prev => prev + 1);
        handleToast("You have a new notification!");
      }
    };
    socket.on("connect", start);
    socket.on("notificationsCount", onCount);
    socket.on("haveNotifications", onNotification);
    if (socket.connected) start();
    return () => {
      socket.off("connect", start);
      socket.off("notificationsCount", onCount);
      socket.off("haveNotifications", onNotification);
    };
  }, [socket, user?._id, user?.name, user?.avatar]);

  function hideNavbar(val: boolean) {
    // Deprecated. We use layouts now. Kept for backwards compatibility if needed by deep components.
  }
  
  function handleToast(message: string) {
    toast((t) => <ToastComponent message={message} t={t} />, {
      style: {
        borderRadius: "4px",
        background: "#333",
        color: "#fff",
        padding: "15px 18px",
      },
    });
  }
  
  function NullifyNotificationsCount() {
    setNotificationsCount(0);
  }

  const contextValue: AppContextType = {
    hideNavbar,
    handleToast,
    socket,
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4">
        <BrandIconOnly className="h-16 w-auto animate-pulse" />
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-now-primary"></div>
      </div>
    );
  }

  if (authError) {
    return <div role="alert" className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4">
      <p>{authError}</p>
      <button onClick={retryAuth} className="px-4 py-2 rounded bg-now-primary text-white">Retry session verification</button>
    </div>;
  }

  return (
    <Context.Provider value={contextValue}>
      <Toaster position="top-center" reverseOrder={false} />
      <GoogleAnalyticsTracker />
      <div className="App selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950 min-h-screen bg-white dark:bg-[#090909] text-gray-900 dark:text-[#F5F5F5] transition-colors duration-200">
        <AuthModalProvider>
          <Suspense fallback={
          <div className="flex flex-col items-center justify-center min-h-screen gap-4">
            <BrandIconOnly className="h-12 w-auto animate-pulse" />
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-now-primary"></div>
          </div>
        }>
          <Routes>
            {/* Public Layout Routes (Accessible to all, but shows AvatarMenu if logged in) */}
            <Route element={<PublicLayout notificationsCount={notificationsCount} />}>
              <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <UnAuthHome />} />
              <Route path="/standard" element={<Navigate to="/" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/about-us" element={<AboutUs />} />
              <Route path="/paths" element={<RoadmapDashboard />} />
              <Route path="/paths/:slug" element={<RoadmapViewer />} />
              <Route path="/paths/:slug/lessons/:lessonSlug" element={<PathLessonViewer />} />
              <Route path="/paths/:slug/lessons" element={<PathLessonViewer />} />
              <Route path="/lessons/:lessonSlug" element={<PathLessonViewer />} />
              <Route path="/roadmaps" element={<Navigate to="/paths" replace />} />
              <Route path="/roadmaps/:slug" element={<RoadmapRedirect />} />
              <Route path="/newsletter" element={<Newsletter />} />
              <Route path="/resources" element={<Navigate to="/blogs" replace />} />
              <Route path="/collaborate" element={<Collaborate />} />
              <Route path="/startups" element={<StartupsUnder />} />
              <Route path="/startups-under" element={<StartupsUnder />} />
              <Route path="/nowdev-card" element={<NowDevCard />} />
              <Route path="/blogs" element={<Blogs />} />
              <Route path="/blog" element={<Navigate to="/blogs" replace />} />
              <Route path="/news" element={<Navigate to="/blogs" replace />} />
              <Route path="/ebooks" element={<Navigate to="/blogs" replace />} />
              <Route path="/blogs/:slug" element={<BlogView />} />
              <Route path="/compare" element={<Comparisons />} />
              <Route path="/compare/:slug" element={<ComparisonView />} />
              <Route path="verify-certificate/:certificateId" element={<VerifyCertificate />} />
              
              {/* AI Module Routes moved to standalone */}
              <Route path="/interviews" element={<InterviewExperiences />} />
              <Route path="/interviews/:id" element={<InterviewExperienceDetail />} />
              <Route path="/learn" element={<LearnCatalog />} />
              <Route path="/learn/:categorySlug" element={<LearnDashboard />} />
              <Route path="/learn/:categorySlug/:lessonSlug" element={<LearnDashboard />} />
              <Route path="/interview-prep" element={<InterviewPrepDashboard />} />
              <Route path="/interview-prep/:categoryId" element={<InterviewPrepDashboard />} />
              <Route path="/community" element={<Community />} />
              <Route path="/community/feed" element={<CommunityFeed />} />
              <Route path="/discussions" element={<CommunityFeed />} />
              <Route path="/tag/:tag" element={<CommunityFeed />} />
              <Route path="/projects" element={<Navigate to="/paths" replace />} />
              <Route path="/projects/:id" element={<Navigate to="/paths" replace />} />
              <Route path="/ai-interview" element={<AIInterviewWizard />} />
              <Route path="/suggestions" element={<Suggestions />} />
              <Route path="/global-search" element={<GlobalSearchResults />} />
              <Route path="/search/:tab/:query" element={<SearchResults />} />
              <Route path="/blog/:id" element={<Post />} />
              
              {/* Static Info Pages */}
              <Route path="/support" element={<HelpCenter />} />
              <Route path="/help" element={<HelpCenter />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/careers/:id" element={<CareerDetail />} />
              <Route path="/careers/:id/apply" element={<ApplyJob />} />
            </Route>

            {/* Protected App Layout Routes (Requires Login) */}
            <Route element={<ProtectedRoute><AppLayout notificationsCount={notificationsCount} /></ProtectedRoute>}>
              <Route path="/interviews/submit" element={<SubmitInterviewExperience />} />
              <Route path="/profile/:username/:tab?" element={<Profile />} />
              <Route path="/user/:username/:tab?" element={<Profile />} />
              <Route path="/notifications" element={<Notifications emptyNotifications={NullifyNotificationsCount} />} />
              <Route path="/write/:postId?" element={
                <div className="write_page mx-auto w-full md:w-3/4 lg:w-1/2 h-full">
                  <Write />
                </div>
              } />
            </Route>

            {/* Admin Routes */}
            <Route element={<AdminGuard><AdminLayout notificationsCount={notificationsCount} /></AdminGuard>}>
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/certificates" element={<AdminCertificates />} />
              <Route path="/admin/certificates/studio" element={<CertificateStudio />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/live" element={<AdminPlaceholder title="Live Users" />} />
              <Route path="/admin/analytics" element={<AdminPlaceholder title="Analytics" />} />
              <Route path="/admin/revenue" element={<AdminPlaceholder title="Revenue" />} />
              <Route path="/admin/learning" element={<AdminContent />} />
              <Route path="/admin/copilot" element={<CopilotAdmin />} />
              <Route path="/admin/interviews" element={<AdminInterviews />} />
              <Route path="/admin/interview-modules" element={<AdminInterviewModules />} />
              <Route path="/admin/interview-uploads" element={<AdminInterviewUploads />} />
              <Route path="/admin/interview-vouchers" element={<AdminInterviewVouchers />} />
              <Route path="/admin/interviews-data" element={<AdminInterviewsData />} />
              <Route path="/admin/interviews-data/:id" element={<AdminInterviewsData />} />
              <Route path="/admin/newsletter" element={<AdminPlaceholder title="Newsletter" />} />
              <Route path="/admin/notifications" element={<SystemNotifications />} />
              <Route path="/admin/search" element={<GlobalSearch />} />
              <Route path="/admin/settings" element={<SystemSettings />} />
              <Route path="/admin/activity" element={<ActivityLogs />} />
            </Route>

            {/* Auth Pages (No layout) */}
            <Route path="/signin/:tab" element={<SignIn />} />
            <Route path="/login" element={<Navigate to="/signin/signin" replace />} />
            <Route path="ai" element={<AIDashboard />} />
            <Route path="ai/companion" element={<AILearningCompanion />} />
            <Route path="ai/roadmap" element={<AIRoadmapBuilder />} />
            {/* Other standalone protected routes */}
            <Route path="/authredirect" element={<AuthRedirect />} />
            <Route path="/setup-profile" element={<CareerProfileWizard isOpen={true} onClose={() => {}} onSuccess={() => { window.location.href = '/' }} />} />
            
            {/* Catch all 404 */}
            <Route path="*" element={<NotFound />} />
            <Route path="/404" element={<NotFound />} />
          </Routes>
        </Suspense>
        <Suspense fallback={null}>
          <AuthModal />
        </Suspense>
        </AuthModalProvider>
      </div>
    </Context.Provider>
  );
}

function ToastComponent({ message, t }: { message: string; t: Toast }) {
  return (
    <div style={{ display: "flex", flexDirection: "row", alignItems: "center" }}>
      <span style={{ color: "white", fontFamily: "Roboto Slab", fontSize: "14px", marginRight: "30px" }}>
        {message}
      </span>
      <button
        style={{ color: "white", backgroundColor: "transparent", border: "none", outline: "none", marginLeft: "18px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
        onClick={() => toast.dismiss(t.id)}
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </button>
    </div>
  );
}

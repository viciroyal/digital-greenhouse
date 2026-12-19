import PageLoading from '@/components/layout/PageLoading';
import { lazy, Suspense } from "react";
import { ClerkProvider, useAuth } from "@clerk/clerk-react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CircadianProvider } from "@/contexts/CircadianContext";
import { AudioBiomeProvider } from "@/contexts/AudioBiomeContext";
import { FieldModeProvider } from "@/contexts/FieldModeContext";
import { PlaybackProvider } from "@/contexts/PlaybackContext";
import MiniMusicPlayer from "@/components/audio/MiniMusicPlayer";
import SeedGrowthIndicator from "@/components/SeedGrowthIndicator";
import DiscoveryHint from "@/components/seed-growth/DiscoveryHint";
import SovereignEmblemLink from "@/components/SovereignEmblemLink";
import GlobalNav from "@/components/GlobalNav";
import { useLocation } from "react-router-dom";
import { showsFloatingExtras } from "@/lib/floatingExtras";

// The music page has its own player; everywhere else the floating extras
// (music, growth seed, hints, logos) show only on the pages listed in
// showsFloatingExtras, so planning pages stay clear.
const FloatingExtras = () => {
  const { pathname, search } = useLocation();
  const show = showsFloatingExtras(pathname, search);
  return (
    <>
      {show && pathname !== "/stage" && <MiniMusicPlayer />}
      {/* Stays mounted on every page so discoveries keep counting. */}
      <SeedGrowthIndicator />
      {show && <DiscoveryHint />}
      {show && <SovereignEmblemLink />}
    </>
  );
};

import AuthLayout from "./pages/AuthLayout";
const Index = lazy(() => import("./pages/Index"));

const CropOracle = lazy(() => import("./pages/CropOracle"));
const Profile = lazy(() => import("./pages/Profile"));
const UserGuide = lazy(() => import("./pages/UserGuide"));
const DevGuide = lazy(() => import("./pages/DevGuide"));
const TestingSuiteDocs = lazy(() => import("./pages/TestingSuiteDocs"));
const CropLibrary = lazy(() => import("./pages/CropLibrary"));
const WeeklyTasks = lazy(() => import("./pages/WeeklyTasks"));
const FirstGarden = lazy(() => import("./pages/FirstGarden"));
const StudioIntake = lazy(() => import("./pages/StudioIntake"));
const TenByTen = lazy(() => import("./pages/TenByTen"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) return <PageLoading />;

  if (!isSignedIn) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={
      <Suspense fallback={<PageLoading />}>
        <FirstGarden />
      </Suspense>
    } />

    <Route path="/stage" element={
      <Suspense fallback={<PageLoading />}>
        <Index />
      </Suspense>
    } />

    <Route path="/crop-oracle" element={
      <Suspense fallback={<PageLoading />}>
        <CropOracle />
      </Suspense>
    } />

    {/* AUTH */}
    <Route
      path="/auth/*"
      element={
        <Suspense fallback={<PageLoading />}>
          <AuthLayout />
        </Suspense>
      }
    />

    {/* PUBLIC */}
    <Route
      path="/user-guide"
      element={
        <Suspense fallback={<PageLoading />}>
          <UserGuide />
        </Suspense>
      }
    />

    <Route
      path="/dev-guide"
      element={
        <Suspense fallback={<PageLoading />}>
          <DevGuide />
        </Suspense>
      }
    />

    {/* PROTECTED */}

    <Route
      path="/profile"
      element={
        <ProtectedRoute>
          <Suspense fallback={<PageLoading />}>
            <Profile />
          </Suspense>
        </ProtectedRoute>
      }
    />

    <Route
      path="/testing-docs"
      element={
        <ProtectedRoute>
          <Suspense fallback={<PageLoading />}>
            <TestingSuiteDocs />
          </Suspense>
        </ProtectedRoute>
      }
    />

    <Route
      path="/crop-library"
      element={

          <Suspense fallback={<PageLoading />}>
            <CropLibrary />
          </Suspense>

      }
    />

    <Route
      path="/weekly-tasks"
      element={

          <Suspense fallback={<PageLoading />}>
            <WeeklyTasks />
          </Suspense>

      }
    />

    <Route path="/first-garden" element={<Navigate to="/" replace />} />

    <Route path="/studio-intake" element={
      <Suspense fallback={<PageLoading />}>
        <StudioIntake />
      </Suspense>
    } />

    <Route path="/ten-by-ten" element={
      <Suspense fallback={<PageLoading />}>
        <TenByTen />
      </Suspense>
    } />

    <Route
      path="*"
      element={
        <Suspense fallback={<PageLoading />}>
          <NotFound />
        </Suspense>
      }
    />
  </Routes>
);

const App = () => (
  <ClerkProvider
    publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string}
    afterSignOutUrl="/"
    appearance={{
      variables: { colorPrimary: 'hsl(151, 43%, 28%)', colorBackground: 'hsl(45, 40%, 99%)', colorText: 'hsl(153, 28%, 17%)', colorTextSecondary: 'hsl(151, 12%, 36%)', fontFamily: 'Nunito Sans, system-ui, sans-serif', borderRadius: '1rem' },
      elements: {
        rootBox: 'w-full', cardBox: 'w-full shadow-none', card: 'w-full bg-card shadow-none border-none p-0',
        header: 'hidden', footer: 'hidden', formFieldLabel: 'text-foreground',
        formFieldInput: 'bg-card border-border text-foreground min-h-11 rounded-xl',
        formButtonPrimary: 'bg-primary text-primary-foreground min-h-11 rounded-xl shadow-none',
        socialButtonsBlockButton: 'min-h-11 rounded-xl',
      },
      layout: { socialButtonsVariant: 'blockButton' },
    }}

    localization={{
      signIn: {
        start: {
          title: "Welcome to your garden",
          subtitle: "Sign in to keep your garden.",
          actionText: "Sign in",
        },

        password: {
          title: "Unlock the garden gate",
          subtitle: "Enter your password to proceed.",

        },

        emailCode: {
          title: "Verification required",
          subtitle: "Enter the code sent to your email.",
          formTitle: "Enter verification code",
          resendButton: "Resend code",
        },
      },

      signUp: {
        start: {
          title: "Welcome to your garden",
          subtitle: "Create an account to keep your garden.",
          actionText: "Sign up",
        },

        emailCode: {
          title: "Verify your identity",
          subtitle: "Enter the code sent to your email.",
          formTitle: "Enter verification code",
          resendButton: "Resend code",
        },
      },

      formFieldLabel__emailAddress: "Email",
      formFieldLabel__password: "Password",

      formFieldInputPlaceholder__emailAddress: "Enter your email",
      formFieldInputPlaceholder__password: "Enter your password",
    }}

  >

  <QueryClientProvider client={queryClient}>
    <CircadianProvider>
        <AudioBiomeProvider>
          <FieldModeProvider>
            <PlaybackProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />

              <BrowserRouter>
                <AppRoutes />
                <FloatingExtras />
                <GlobalNav />
              </BrowserRouter>
            </TooltipProvider>
            </PlaybackProvider>
          </FieldModeProvider>
        </AudioBiomeProvider>
      </CircadianProvider>
    </QueryClientProvider>
  </ClerkProvider>
);

export default App;


import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { Toaster } from "sonner";
import { ThemeProvider, useTheme } from "./hooks/ThemeContext";
import LoadingSpinner from "./components/LoadingSpinner";
import { PresenceInitializer } from "./components/PresenceInitializer";
import { MainApp } from "./components/MainApp";

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}

function AppShell() {
  const { darkMode } = useTheme();
  return (
    <div className={`min-h-screen ${darkMode ? "dark" : ""}`}>
      <div className="min-h-screen bg-white dark:bg-neutral-900 transition-colors">
        <Authenticated>
          <AuthenticatedApp />
        </Authenticated>
        <Unauthenticated>
          <UnauthenticatedApp />
        </Unauthenticated>
        <Toaster />
      </div>
    </div>
  );
}

function AuthenticatedApp() {
  const currentUser = useQuery(api.users.getCurrentUser);

  if (currentUser === undefined || currentUser === null || !currentUser.name) {
    return <LoadingSpinner />;
  }

  return (
    <PresenceInitializer userId={currentUser._id} roomId="main">
      <MainApp />
    </PresenceInitializer>
  );
}

// PresenceInitializer has been extracted into components/PresenceInitializer

function UnauthenticatedApp() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#ffd1dc] to-[#ffb6c1]">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm h-16 flex justify-center items-center border-b shadow-sm">
        <h2 className="text-2xl font-bold text-[#d63384]">TengChat</h2>
      </header>
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome to TengChat</h1>
            <p className="text-gray-600">Connect with friends and share your moments</p>
            <p className="text-sm text-gray-500 mt-2">
              New here? Just enter your email and password to create an account, or sign in if you already have one.
            </p>
          </div>
          <SignInForm />
        </div>
      </main>
    </div>
  );
}
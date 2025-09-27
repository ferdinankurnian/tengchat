import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { SignOutButton } from "../SignOutButton";
import { User, Bell, Palette, LogOut, Moon, Sun, Clock } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../hooks/ThemeContext";

export function SettingsPage() {
  const { darkMode, toggleDarkMode } = useTheme();
  const currentUser = useQuery(api.users.getCurrentUser);
  const updateTimeFormat = useMutation(api.users.updateTimeFormat);

  const handleTimeFormatChange = async (format: "12h" | "24h") => {
    if (!currentUser) return;
    try {
      await updateTimeFormat({ timeFormat: format });
      toast.success("Time format updated!");
    } catch (error) {
      console.error("Failed to update time format", error);
      toast.error("Failed to update time format.");
    }
  };

  const settingsSections = [
    {
      title: "Profile Settings",
      icon: User,
      items: [
        { label: "Edit Profile", action: () => {} },
        { label: "Change PIN ID", action: () => {} },
        { label: "Privacy Settings", action: () => {} },
      ],
    },
    {
      title: "Notification Settings",
      icon: Bell,
      items: [
        { label: "Message Notifications", action: () => {} },
        { label: "Story Notifications", action: () => {} },
        { label: "Sound Settings", action: () => {} },
      ],
    },
    {
      title: "Appearance Settings",
      icon: Palette,
      items: [
        { 
          label: darkMode ? "Light Mode" : "Dark Mode", 
          action: toggleDarkMode,
          icon: darkMode ? Sun : Moon,
        },
        {
          label: "Time Format",
          icon: Clock,
          element: (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleTimeFormatChange("12h")}
                className={`px-3 py-1 rounded-md text-sm font-medium ${
                  currentUser?.timeFormat === "12h" || !currentUser?.timeFormat
                    ? "bg-[#ffd1dc] text-gray-800"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                12h
              </button>
              <button
                onClick={() => handleTimeFormatChange("24h")}
                className={`px-3 py-1 rounded-md text-sm font-medium ${
                  currentUser?.timeFormat === "24h"
                    ? "bg-[#ffd1dc] text-gray-800"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                24h
              </button>
            </div>
          ),
        },
        { label: "Chat Wallpaper", action: () => {} },
        { label: "Font Size", action: () => {} },
      ],
    },
  ];

  return (
    <div className="h-full bg-white dark:bg-neutral-900 pb-16 lg:pb-0">
      <div className="sticky top-0 z-10 bg-white dark:bg-neutral-900 p-4 border-b border-gray-200 dark:border-neutral-700">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-neutral-200">Settings</h2>
      </div>
      
      <div className="p-4 space-y-6">
        {/* Profile Card */}
        <div className="bg-gradient-to-r from-[#ffd1dc] to-[#ffb6c1] rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-gray-800">
                {currentUser?.name?.[0]?.toUpperCase() || "?"}
              </span>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-800">
                {currentUser?.name || "Unknown User"}
              </h3>
              <p className="text-gray-700">PIN: {currentUser?.pinId || "N/A"}</p>
              {currentUser?.bio && (
                <p className="text-gray-700 text-sm mt-1">{currentUser.bio}</p>
              )}
            </div>
          </div>
        </div>

        {/* Settings Sections */}
        {settingsSections.map((section) => (
          <div key={section.title} className="bg-gray-50 dark:bg-neutral-800 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-neutral-700">
              <div className="flex items-center gap-3">
                <section.icon size={20} className="text-[#d63384] dark:text-[#ffd1dc]" />
                <h3 className="font-semibold text-gray-800 dark:text-neutral-200">
                  {section.title}
                </h3>
              </div>
            </div>
            
            <div className="divide-y divide-gray-200 dark:divide-neutral-700">
              {section.items.map((item) => (
                <button
                  key={item.label}
                  onClick={item.action}
                  className="w-full p-4 text-left hover:bg-gray-100 dark:hover:bg-neutral-700 transition-colors flex items-center justify-between"
                >
                  <span className="text-gray-800 dark:text-neutral-200">{item.label}</span>
                  {item.icon && <item.icon size={16} className="text-gray-500 dark:text-neutral-400" />}
                  {item.element && item.element} {/* Render custom element if provided */}
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Logout Section */}
        <div className="bg-red-50 dark:bg-red-900/20 rounded-2xl overflow-hidden">
          <div className="p-4">
            <div className="flex items-center gap-3 mb-4">
              <LogOut size={20} className="text-red-600 dark:text-red-400" />
              <h3 className="font-semibold text-red-600 dark:text-red-400">
                Account
              </h3>
            </div>
            
            <SignOutButton />
          </div>
        </div>
      </div>
    </div>
  );
}

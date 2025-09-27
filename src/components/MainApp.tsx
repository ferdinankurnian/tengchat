import { useState } from "react";
import { ChatPage } from "./ChatPage";
import { StoryPage } from "./StoryPage";
import { SettingsPage } from "./SettingsPage";
import { MessageCircle, Camera, Settings } from "lucide-react";
import { Id } from "../../convex/_generated/dataModel";

type Page = "chat" | "story" | "settings";

export function MainApp() {
  const [currentPage, setCurrentPage] = useState<Page>("chat");
  const [selectedConversation, setSelectedConversation] =
    useState<Id<"conversations"> | null>(null);

  const renderPage = () => {
    switch (currentPage) {
      case "chat":
        return (
          <ChatPage
            selectedConversation={selectedConversation}
            setSelectedConversation={setSelectedConversation}
          />
        );
      case "story":
        return <StoryPage />;
      case "settings":
        return <SettingsPage />;
      default:
        return (
          <ChatPage
            selectedConversation={selectedConversation}
            setSelectedConversation={setSelectedConversation}
          />
        );
    }
  };

  return (
    <div className="h-screen flex flex-col lg:flex-row bg-white dark:bg-neutral-900">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex lg:w-20 lg:flex-col bg-neutral-50 dark:bg-neutral-800 border-r border-gray-200 dark:border-neutral-700">
        <div className="p-6 border-b border-gray-200 dark:border-neutral-700">
          <h1 className="text-2xl font-bold text-[#d63384] dark:text-[#ffd1dc]">TC</h1>
        </div>
        
        <nav className="flex-1 p-4">
          <div className="space-y-2">
            <button
              onClick={() => setCurrentPage("chat")}
              className={`w-full flex flex-col justify-center items-center px-4 py-3 rounded-xl transition-colors ${
                currentPage === "chat"
                  ? "bg-[#ffd1dc] text-gray-800"
                  : "text-gray-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700"
              }`}
              title="Chats"
            >
              <MessageCircle size={20} />
            </button>
            
            <button
              onClick={() => setCurrentPage("story")}
              className={`w-full flex flex-col justify-center items-center px-4 py-3 rounded-xl transition-colors ${
                currentPage === "story"
                  ? "bg-[#ffd1dc] text-gray-800"
                  : "text-gray-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700"
              }`}
            >
              <Camera size={20} />
            </button>
            
            <button
              onClick={() => setCurrentPage("settings")}
              className={`w-full flex flex-col justify-center items-center px-4 py-3 rounded-xl transition-colors ${
                currentPage === "settings"
                  ? "bg-[#ffd1dc] text-gray-800"
                  : "text-gray-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700"
              }`}
            >
              <Settings size={20} />
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        {renderPage()}
      </div>

      {/* Mobile Bottom Navigation */}
      {!selectedConversation && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-neutral-800 border-t border-gray-200 dark:border-neutral-700 px-4 py-2">
          <div className="flex justify-around items-center">
            <button
              onClick={() => setCurrentPage("chat")}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                currentPage === "chat"
                  ? "text-[#d63384] dark:text-[#ffd1dc]"
                  : "text-gray-500 dark:text-neutral-400"
              }`}
            >
              <MessageCircle size={24} />
              <span className="text-xs font-medium">Chat</span>
            </button>
            
            <button
              onClick={() => setCurrentPage("story")}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                currentPage === "story"
                  ? "text-[#d63384] dark:text-[#ffd1dc]"
                  : "text-gray-500 dark:text-neutral-400"
              }`}
            >
              <Camera size={24} />
              <span className="text-xs font-medium">Story</span>
            </button>
            
            <button
              onClick={() => setCurrentPage("settings")}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                currentPage === "settings"
                  ? "text-[#d63384] dark:text-[#ffd1dc]"
                  : "text-gray-500 dark:text-neutral-400"
              }`}
            >
              <Settings size={24} />
              <span className="text-xs font-medium">Settings</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
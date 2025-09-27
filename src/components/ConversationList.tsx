import { Id } from "../../convex/_generated/dataModel";
import { Plus } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

interface Conversation {
  _id: Id<"conversations">;
  type: "direct" | "group";
  displayName?: string;
  lastMessage?: string;
  lastMessageTime?: number;
  avatar?: Id<"_storage">;
}

interface ConversationListProps {
  conversations: Conversation[];
  selectedConversation: Id<"conversations"> | null;
  onSelectConversation: (id: Id<"conversations">) => void;
  showAddContact: boolean;
  setShowAddContact: (show: boolean) => void;
}

export function ConversationList({
  conversations,
  selectedConversation,
  onSelectConversation,
  setShowAddContact,
}: ConversationListProps) {
  const currentUser = useQuery(api.users.getCurrentUser);

  const formatTime = (timestamp?: number) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const timeOptions: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
      hour12: currentUser?.timeFormat !== "24h", // Default to 12h if not 24h
    };

    if (diff < 24 * 60 * 60 * 1000) {
      return date.toLocaleTimeString([], timeOptions);
    } else if (diff < 7 * 24 * 60 * 60 * 1000) {
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-neutral-900">
      <div className="p-4 border-b border-gray-200 dark:border-neutral-700 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-neutral-200">Chats</h2>
        <button
          onClick={() => setShowAddContact(true)}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-700 transition-colors text-gray-600 dark:text-neutral-300"
          title="Add Contact"
        >
          <Plus size={20} />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <div className="w-16 h-16 bg-[#ffd1dc] rounded-full flex items-center justify-center mb-4">
              <span className="text-2xl">💬</span>
            </div>
            <h3 className="text-lg font-medium text-gray-800 dark:text-neutral-200 mb-2">
              No conversations yet
            </h3>
            <p className="text-gray-600 dark:text-neutral-400 text-sm">
              Add contacts to start chatting
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-neutral-800">
            {conversations.map((conversation) => (
              <button
                key={conversation._id}
                onClick={() => onSelectConversation(conversation._id)}
                className={`w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors ${
                  selectedConversation === conversation._id
                    ? "bg-[#ffd1dc]/20 border-r-2 border-[#ffd1dc]"
                    : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-[#ffd1dc] rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-lg font-medium text-gray-800">
                      {conversation.displayName?.[0]?.toUpperCase() || "?"}
                    </span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-medium text-gray-800 dark:text-neutral-200 truncate">
                        {conversation.displayName || "Unknown"}
                      </h3>
                      <span className="text-xs text-gray-500 dark:text-neutral-400 flex-shrink-0">
                        {formatTime(conversation.lastMessageTime)}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 dark:text-neutral-400 truncate">
                      {conversation.lastMessage || "No messages yet"}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

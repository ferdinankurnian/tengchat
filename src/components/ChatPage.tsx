import { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { ConversationList } from "./ConversationList";
import { ChatView } from "./ChatView";
import { Id } from "../../convex/_generated/dataModel";
import { AddContactModal } from "./AddContactModal";

interface ChatPageProps {
  selectedConversation: Id<"conversations"> | null;
  setSelectedConversation: (id: Id<"conversations"> | null) => void;
}

export function ChatPage({ selectedConversation, setSelectedConversation }: ChatPageProps) {
  const conversations = useQuery(api.conversations.getConversations) || [];
  const [showAddContact, setShowAddContact] = useState(false);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && selectedConversation) {
        setSelectedConversation(null);
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [selectedConversation, setSelectedConversation]);

  return (
    <div className="flex h-full">
      {/* Conversation List - Hidden on mobile when chat is selected */}
      <div className={`w-full lg:w-96 lg:border-r border-gray-200 dark:border-neutral-700 ${
        selectedConversation ? "hidden lg:block" : "block"
      }`}>
        <ConversationList
          conversations={conversations}
          selectedConversation={selectedConversation}
          onSelectConversation={setSelectedConversation}
          showAddContact={showAddContact}
          setShowAddContact={setShowAddContact}
        />
      </div>

      {/* Chat View */}
      <div className={`flex-1 ${selectedConversation ? "block" : "hidden lg:block"}`}>
        {selectedConversation ? (
          <ChatView
            conversationId={selectedConversation}
            onBack={() => setSelectedConversation(null)}
          />
        ) : (
          <div className="hidden lg:flex h-full items-center justify-center bg-neutral-50 dark:bg-neutral-800">
            <div className="text-center">
              <div className="w-24 h-24 bg-[#ffd1dc] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">💬</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-neutral-200 mb-2">
                Welcome to TengChat
              </h3>
              <p className="text-gray-600 dark:text-neutral-400">
                Select a conversation to start chatting
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Add Contact Modal */}
      {showAddContact && (
        <AddContactModal onClose={() => setShowAddContact(false)} />
      )}
    </div>
  );
}

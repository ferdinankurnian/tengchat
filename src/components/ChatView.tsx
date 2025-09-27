import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { ArrowLeft, Send, ArrowDownCircle } from "lucide-react";
import { toast } from "sonner";
import { usePresenceList } from "../hooks/PresenceContext";

interface ChatViewProps {
  conversationId: Id<"conversations">;
  onBack: () => void;
}

const SCROLL_THRESHOLD = 48; // 3rem in pixels, for smart auto-scroll

export function ChatView({ conversationId, onBack }: ChatViewProps) {
  const [newMessageText, setNewMessageText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isScrolledToBottom, setIsScrolledToBottom] = useState(true);
  const [newMessagesCount, setNewMessagesCount] = useState(0);
  const prevMessagesLength = useRef(0);

  const conversation = useQuery(api.conversations.getConversation, { conversationId });
  const messages = useQuery(api.conversations.getMessages, { conversationId }) || [];
  const sendMessage = useMutation(api.conversations.sendMessage);
  const currentUser = useQuery(api.users.getCurrentUser);

  const presenceList = usePresenceList();
  // Derive chat partner from the conversation response (server enriches it)
  type ChatPartner = {
    _id: Id<"users">;
    name?: string;
    avatar?: string;
    isOnline?: boolean;
    lastSeen?: number;
  };
  const chatPartner = conversation?.chatPartner as ChatPartner | null | undefined;
  const chatPartnerPresence = presenceList?.find((p) => p.userId === (chatPartner?._id as unknown as string));

  const presenceText = (() => {
    if (chatPartnerPresence) return "Online";
    const ts = chatPartner?.lastSeen;
    if (!ts) return "Offline";
    try {
      const use12h = currentUser?.timeFormat ? currentUser.timeFormat === "12h" : true;
      const time = new Date(ts).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: use12h,
      });
      return `Last seen at ${time}`;
    } catch {
      return "Offline";
    }
  })();

  // Helper to format message times using user's preferred 12h/24h format when available
  const formatTime = (ts: number) => {
    const use12h = currentUser?.timeFormat ? currentUser.timeFormat === "12h" : true;
    try {
      return new Date(ts).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: use12h,
      });
    } catch (_) {
      return "";
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    setIsScrolledToBottom(true);
    setNewMessagesCount(0);
  };

  // Effect for initial scroll and when messages change
  useEffect(() => {
    // Only run if messages actually changed (new message arrived)
    if (messages.length > prevMessagesLength.current) {
      const lastMessage = messages[messages.length - 1];
      const isNewMessageFromCurrentUser = lastMessage?.senderId === currentUser?._id;

      if (isNewMessageFromCurrentUser || isScrolledToBottom) {
        scrollToBottom();
      } else {
        // If not at bottom and new message is from someone else, increment count
        setNewMessagesCount((prev) => prev + 1);
      }
    }
    prevMessagesLength.current = messages.length; // Update for next render
  }, [messages, isScrolledToBottom, currentUser?._id]);

  // Effect for scroll detection
  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const scrolledToBottom = scrollHeight - scrollTop <= clientHeight + SCROLL_THRESHOLD;
      setIsScrolledToBottom(scrolledToBottom);

      // If user manually scrolls to bottom, reset new message count
      if (scrolledToBottom) {
        setNewMessagesCount(0);
      }
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [chatContainerRef]);

  // Effect for auto-resizing textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto'; // Reset height to recalculate

      const maxHeight = 120; // Roughly 4 lines (py-3 + 4 * line-height of 1.5rem = 12px*2 + 4*24px = 24 + 96 = 120px)
      if (textarea.scrollHeight > maxHeight) {
        textarea.style.overflowY = 'auto';
        textarea.style.height = maxHeight + 'px';
      } else {
        textarea.style.overflowY = 'hidden';
        textarea.style.height = textarea.scrollHeight + 'px'; // Set height only if not exceeding max
      }
    }
  }, [newMessageText]); // Rerun when message text changes

  const handleSend = async () => { // Modified: removed 'e: React.FormEvent'
    if (!newMessageText.trim()) {
      return;
    }

    const messageText = newMessageText.trim();
    setNewMessageText("");

    try {
      await sendMessage({
        conversationId,
        content: messageText,
        type: "text",
      });
      // Message sent, ensure scroll to bottom
      scrollToBottom();
    } catch (error) {
      toast.error("Failed to send message");
      setNewMessageText(messageText); // Restore message if sending fails
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault(); // Prevent new line
      handleSend(); // Call handleSend
    }
  };





  if (conversation === undefined || currentUser === undefined) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ffd1dc]"></div>
      </div>
    );
  }

  if (conversation === null) {
    return (
      <div className="h-full flex items-center justify-center text-gray-600 dark:text-neutral-400">
        Conversation not found.
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white dark:bg-neutral-900">
      <div className="sticky top-0 z-10 flex items-center gap-3 p-4 border-b border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">
        <button onClick={onBack} className="lg:hidden p-2 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-700 transition-colors">
          <ArrowLeft size={20} className="text-gray-600 dark:text-neutral-400" />
        </button>
        <div className="w-10 h-10 bg-[#ffd1dc] rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-lg font-medium text-gray-800">
            {chatPartner?.name?.[0]?.toUpperCase() || "?"}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-800 dark:text-neutral-200">
            {chatPartner?.name || "Unknown"}
          </h3>
          <p className="text-sm text-gray-500 dark:text-neutral-400">{presenceText}</p>

        </div>
      </div>

      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages?.map((message) => {
          const isOwn = message.senderId === currentUser?._id;
          return (
            <div
              key={message._id}
              className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[70%] p-3 rounded-lg ${
                  isOwn
                    ? "bg-[#ffd1dc] text-gray-800"
                    : "bg-gray-100 dark:bg-neutral-800 text-gray-800 dark:text-neutral-200"
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
                <span
                  className={`text-xs mt-1 block ${isOwn ? "text-gray-600" : "text-gray-500 dark:text-neutral-400"}`}
                >
                  {formatTime(message._creationTime)}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form key={conversationId} className="sticky bottom-0 z-10 p-4 border-t border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">
        {newMessagesCount > 0 && (
          <button
            type="button"
            onClick={scrollToBottom}
            className="w-full p-2 mb-2 bg-[#ffd1dc] hover:bg-[#ffb6c1] text-gray-800 rounded-full transition-colors flex items-center justify-center gap-2"
          >
            <ArrowDownCircle size={20} />
            {newMessagesCount} new message{newMessagesCount > 1 ? "s" : ""}
          </button>
        )}
        <div className="flex items-center gap-2">
          <textarea
            ref={textareaRef}
            rows={1}
            value={newMessageText}
            onChange={(e) => setNewMessageText(e.target.value)}
            placeholder="Type a message..."
            maxLength={256}
            className="flex-1 px-4 py-3 rounded-lg border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-800 dark:text-neutral-200 focus:border-[#ffd1dc] focus:ring-2 focus:ring-[#ffd1dc]/20 outline-none transition-all"
            style={{ resize: 'none', overflowY: 'hidden' }}
            onKeyDown={handleKeyDown}
          ></textarea>
          <button
            type="button" // Modified: changed type to button
            onClick={handleSend} // Modified: added onClick handler
            disabled={!newMessageText.trim()}
            className="bg-[#ffd1dc] hover:bg-[#ffb6c1] text-gray-800 p-3 rounded-full transition-colors disabled:opacity-50"
          >
            <Send size={20} />
          </button>
        </div>
        <p className="text-xs text-gray-500 dark:text-neutral-400 mt-2 text-center">
          {newMessageText.length}/256 Characters
        </p>
      </form>
    </div>
  );
}
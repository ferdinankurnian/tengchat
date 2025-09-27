import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { X, Search, UserPlus } from "lucide-react";
import { toast } from "sonner";

interface AddContactModalProps {
  onClose: () => void;
}

export function AddContactModal({ onClose }: AddContactModalProps) {
  const [pinId, setPinId] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  
  const foundUser = useQuery(
    api.users.findUserByPinId,
    pinId.trim() ? { pinId: pinId.trim() } : "skip"
  );
  
  const addContact = useMutation(api.users.addContact);
  const createDirectConversation = useMutation(api.conversations.createDirectConversation);

  const handleAddContact = async () => {
    if (!foundUser) return;

    setIsSearching(true);
    try {
      await addContact({ pinId: pinId.trim() });
      await createDirectConversation({ contactId: foundUser._id });
      toast.success(`Added ${foundUser.name} to your contacts!`);
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to add contact");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-neutral-800 rounded-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-neutral-700">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-neutral-200">
            Add Contact
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-neutral-700 rounded-full transition-colors"
          >
            <X size={20} className="text-gray-600 dark:text-neutral-400" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-2">
              Enter PIN ID
            </label>
            <div className="relative">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={pinId}
                onChange={(e) => setPinId(e.target.value.replace(/[^a-zA-Z0-9]/g, ""))}
                placeholder="Search by PIN ID"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-gray-800 dark:text-neutral-200 focus:border-[#ffd1dc] focus:ring-2 focus:ring-[#ffd1dc]/20 outline-none transition-all"
                maxLength={20}
              />
            </div>
          </div>

          {/* Search Results */}
          {pinId.trim() && (
            <div className="border border-gray-200 dark:border-neutral-600 rounded-xl p-4">
              {foundUser === undefined ? (
                <div className="flex items-center justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#ffd1dc]"></div>
                </div>
              ) : foundUser ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#ffd1dc] rounded-full flex items-center justify-center">
                      <span className="text-lg font-medium text-gray-800">
                        {foundUser.name[0].toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-800 dark:text-neutral-200">
                        {foundUser.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-neutral-400">
                        PIN: {foundUser.pinId}
                      </p>
                      {foundUser.bio && (
                        <p className="text-sm text-gray-500 dark:text-neutral-400 mt-1">
                          {foundUser.bio}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={handleAddContact}
                    disabled={isSearching}
                    className="p-2 bg-[#ffd1dc] hover:bg-[#ffb6c1] text-gray-800 rounded-full transition-colors disabled:opacity-50"
                  >
                    <UserPlus size={20} />
                  </button>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-gray-600 dark:text-neutral-400">
                    No user found with PIN ID "{pinId}"
                  </p>
                </div>
              )}
            </div>
          )}

          {!pinId.trim() && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-[#ffd1dc] rounded-full flex items-center justify-center mx-auto mb-4">
                <Search size={24} className="text-gray-800" />
              </div>
              <p className="text-gray-600 dark:text-neutral-400">
                Enter a PIN ID to find and add contacts
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

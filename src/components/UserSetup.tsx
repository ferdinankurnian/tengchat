import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function UserSetup() {
  const [name, setName] = useState("");
  const [pinId, setPinId] = useState("");
  const [bio, setBio] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const createUser = useMutation(api.users.createUser);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !pinId.trim()) return;

    setIsLoading(true);
    try {
      await createUser({
        name: name.trim(),
        pinId: pinId.trim(),
        bio: bio.trim() || undefined,
      });
      toast.success("Profile created successfully!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create profile");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#ffd1dc] to-[#ffb6c1] p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Complete Your Profile</h1>
          <p className="text-gray-600">Set up your TengChat profile to get started</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Display Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#ffd1dc] focus:ring-2 focus:ring-[#ffd1dc]/20 outline-none transition-all"
              placeholder="Enter your name"
              required
            />
          </div>

          <div>
            <label htmlFor="pinId" className="block text-sm font-medium text-gray-700 mb-2">
              PIN ID
            </label>
            <input
              id="pinId"
              type="text"
              value={pinId}
              onChange={(e) => setPinId(e.target.value.replace(/[^a-zA-Z0-9]/g, ""))}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#ffd1dc] focus:ring-2 focus:ring-[#ffd1dc]/20 outline-none transition-all"
              placeholder="Choose a unique PIN ID"
              maxLength={20}
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Others can find you using this PIN ID
            </p>
          </div>

          <div>
            <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
              Bio (Optional)
            </label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#ffd1dc] focus:ring-2 focus:ring-[#ffd1dc]/20 outline-none transition-all resize-none"
              placeholder="Tell us about yourself"
              rows={3}
              maxLength={150}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !name.trim() || !pinId.trim()}
            className="w-full bg-[#ffd1dc] hover:bg-[#ffb6c1] text-gray-800 font-semibold py-3 px-4 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Creating Profile..." : "Complete Setup"}
          </button>
        </form>
      </div>
    </div>
  );
}

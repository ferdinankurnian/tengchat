import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Plus } from "lucide-react";

export function StoryPage() {
  const stories = useQuery(api.stories.getStories) || [];

  return (
    <div className="h-full bg-white dark:bg-neutral-900 pb-16 lg:pb-0">
      <div className="p-4 border-b border-gray-200 dark:border-neutral-700">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-neutral-200">Stories</h2>
      </div>
      
      <div className="p-4">
        {/* Add Story Card */}
        <div className="mb-6">
          <button className="w-full bg-gradient-to-r from-[#ffd1dc] to-[#ffb6c1] rounded-2xl p-6 text-left hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Plus size={24} className="text-gray-800" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 text-lg">Add to your story</h3>
                <p className="text-gray-700 text-sm">Share a moment with your friends</p>
              </div>
            </div>
          </button>
        </div>

        {/* Stories Grid */}
        {stories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 bg-[#ffd1dc] rounded-full flex items-center justify-center mb-4">
              <span className="text-3xl">📸</span>
            </div>
            <h3 className="text-lg font-medium text-gray-800 dark:text-neutral-200 mb-2">
              No stories yet
            </h3>
            <p className="text-gray-600 dark:text-neutral-400 text-sm">
              Be the first to share a story!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stories.map((userStories) => (
              <div
                key={userStories.userId}
                className="bg-gray-50 dark:bg-neutral-800 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
              >
                <div className="aspect-[3/4] bg-gradient-to-br from-[#ffd1dc] to-[#ffb6c1] relative">
                  {userStories.stories[0]?.contentUrl && (
                    <img
                      src={userStories.stories[0].contentUrl}
                      alt="Story"
                      className="w-full h-full object-cover"
                    />
                  )}
                  
                  {/* User Avatar */}
                  <div className="absolute top-4 left-4">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border-2 border-white">
                      <span className="text-sm font-medium text-gray-800">
                        {userStories.userName?.[0]?.toUpperCase() || "?"}
                      </span>
                    </div>
                  </div>
                  
                  {/* Story Count */}
                  {userStories.stories.length > 1 && (
                    <div className="absolute top-4 right-4 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
                      {userStories.stories.length}
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  <h3 className="font-medium text-gray-800 dark:text-neutral-200 truncate">
                    {userStories.userName}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-neutral-400">
                    {userStories.stories.length} {userStories.stories.length === 1 ? "story" : "stories"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

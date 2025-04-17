"use client";

import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@prisma/client";

export function MessageInbox() {
  // Mock data - replace with real data fetching
  const conversations: {
    id: string;
    user: User;
    lastMessage: string;
    unread: number;
    timestamp: Date;
  }[] = [];

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-4 border-b">
        <h3 className="font-medium">Conversations</h3>
      </div>
      <div className="divide-y">
        {conversations.map((conversation, index) => (
          <motion.div
            key={conversation.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
          >
            <div className="flex items-start space-x-3">
              <Avatar>
                <AvatarImage src={conversation.user.image || undefined} />
                <AvatarFallback>
                  {conversation.user.name?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between">
                  <h4 className="font-medium truncate">
                    {conversation.user.name}
                  </h4>
                  <span className="text-xs text-gray-500">
                    {new Date(conversation.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-sm text-gray-500 truncate">
                  {conversation.lastMessage}
                </p>
              </div>
              {conversation.unread > 0 && (
                <div className="bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {conversation.unread}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

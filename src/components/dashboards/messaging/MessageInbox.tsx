"use client";

import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@prisma/client";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";
import { NutOff } from "lucide-react";

interface Conversation {
  id: string;
  user: User;
  lastMessage: string;
  unread: number;
  timestamp: Date;
}

export function MessageInbox() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const response = await fetch("/api/vendor/messages");
        if (!response.ok) throw new Error("Failed to fetch conversations");
        const { data } = await response.json();
        setConversations(data);
      } catch (error) {
        toast({
          message:
            error instanceof Error
              ? error.message
              : "Failed to load conversations",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, [toast]);

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-4 border-b">
        <h3 className="font-medium">Conversations</h3>
      </div>

      {loading && (
        <div className="divide-y">
          {[1, 2, 3].map((id) => (
            <div key={id} className="p-4 h-20 animate-pulse"></div>
          ))}
        </div>
      )}

      {!loading && conversations.length === 0 && (
        <div className="p-4 text-center text-gray-500">
          {/* Add icon */}
          <NutOff className="h-10 w-10 mx-auto text-gray-400" />
          <br />
          <span className="font-medium"> No conversations found.</span> <br />
        </div>
      )}
      {!loading && conversations.length > 0 && (
        <div className="p-1 text-center text-gray-500">
          You have {conversations.length} conversation(s).
        </div>
      )}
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

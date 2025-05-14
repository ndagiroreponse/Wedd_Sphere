"use client";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { ConversationView } from "@/components/messaging/ConversationView";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Conversation, MessageWithSender } from "@/types/messaging";
import { MessageInbox } from "./MessageInbox";
import { UserData } from "@/types/user";

export default function VendorMessagescomponent() {
  const { data: session } = useSession();
  const params = useParams();
  const conversationId = params?.id;
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<MessageWithSender[]>([]);

  useEffect(() => {
    if (!session?.user?.id) return;

    // Fetch conversations
    const fetchConversations = async () => {
      const res = await fetch("/api/messages/conversations");
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations);
      }
    };

    fetchConversations();
  }, [session?.user?.id]);

  useEffect(() => {
    if (!conversationId || !session?.user?.id) return;

    // Fetch messages for the conversation
    const fetchMessages = async () => {
      const res = await fetch(`/api/messages?bookingId=${conversationId}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.data);
      }
    };

    fetchMessages();
  }, [conversationId, session?.user?.id]);

  if (!session?.user) return null;

  return (
    <div className="h-full">
      <h1 className="text-2xl font-bold mb-6">Messages</h1>
      <div className="border rounded-lg h-[calc(100vh-180px)]">
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize={30} minSize={25}>
            <MessageInbox initialConversations={conversations} />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={70}>
            {conversationId ? (
              <ConversationView
                initialMessages={messages}
                currentUser={session.user as UserData}
                otherUser={session.user as UserData}
                bookingId={conversationId as string}
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">Select a conversation</p>
              </div>
            )}
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}

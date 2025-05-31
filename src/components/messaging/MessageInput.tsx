"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Paperclip, Smile, Send } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { sendMessage, sendTypingEvent } from "@/actions/sendMessage";
import { useSession } from "next-auth/react";
import { useToast } from "@/components/toast-provider";

interface MessageInputProps {
  receiverId: string;
  bookingId?: string;
  onSend: () => void;
}

export function MessageInput({
  receiverId,
  bookingId,
  onSend,
}: MessageInputProps) {
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const debouncedTyping = useDebounce(isTyping, 1000);
  const { data: session } = useSession();
  const inputRef = useRef<HTMLInputElement>(null);

  const { toast } = useToast();

  useEffect(() => {
    if (debouncedTyping && session?.user?.id) {
      sendTypingEvent(session.user.id, receiverId, true);
    } else if (session?.user?.id) {
      sendTypingEvent(session.user.id, receiverId, false);
    }
  }, [debouncedTyping, receiverId, session?.user?.id]);

  const handleSend = async () => {
    if (!message.trim() || !session?.user?.id) return;

    try {
      await sendMessage(session.user.id, receiverId, message, bookingId);
      setMessage("");
      onSend();
      inputRef.current?.focus();
    } catch (error) {
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
    }
  };

  return (
    <div className="p-4 border-t">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon">
          <Paperclip className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon">
          <Smile className="h-5 w-5" />
        </Button>
        <Input
          ref={inputRef}
          placeholder="Type your message..."
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            setIsTyping(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          onBlur={() => setIsTyping(false)}
        />
        <Button size="icon" onClick={handleSend}>
          <Send className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}

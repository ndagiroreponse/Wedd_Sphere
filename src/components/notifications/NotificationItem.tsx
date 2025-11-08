"use client";

import { Notification } from "@prisma/client";
import { formatDistanceToNow } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface NotificationItemProps {
  notification: Notification;
  onClick: (id: string) => void;
}

export function NotificationItem({
  notification,
  onClick,
}: NotificationItemProps) {
  return (
    <div
      className={cn(
        "p-2 m-1 rounded-lg shadow shadow-[#EED7C4] hover:bg-gray-50 cursor-pointer",
        !notification.isRead && "bg-blue-50"
      )}
      onClick={() => onClick(notification.id)}
    >
      <div className="flex items-start space-x-3">
        <Avatar className="h-8 w-8 shadow shadow-black">
          <AvatarImage src={notification.image || undefined} />
          <AvatarFallback>
            {notification.title?.charAt(0).toUpperCase() || "N"}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium">{notification.title}</h4>
          <p className="text-sm text-gray-500 truncate">
            {notification.message}
          </p>
          <p className="text-xs text-pink-400 mt-1">
            {formatDistanceToNow(new Date(notification.createdAt), {
              addSuffix: true,
            })}
          </p>
        </div>
        {!notification.isRead && (
          <div className="h-2 w-2 rounded-full bg-blue-500" />
        )}
      </div>
    </div>
  );
}

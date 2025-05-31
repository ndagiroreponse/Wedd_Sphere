"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { pusherClient } from "@/lib/pusher";
import { Notification } from "@prisma/client";
import { toast } from "sonner";
import { markNotificationAsRead } from "@/actions/notifications";
import { useSession } from "next-auth/react";
import { BellIcon } from "lucide-react";
import { NotificationItem } from "./NotificationItem";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useRouter } from "next/navigation";

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const { data: session } = useSession();
  const router = useRouter();

  // Use ref to get current notifications without causing re-renders
  const notificationsRef = useRef<Notification[]>([]);
  notificationsRef.current = notifications;

  const handleNotificationClick = useCallback(
    async (id: string) => {
      const notification = notificationsRef.current.find((n) => n.id === id);
      if (!notification) return;

      await markNotificationAsRead(id);

      if (notification.referenceId) {
        switch (notification.type) {
          case "BOOKING_REQUEST":
          case "BOOKING_UPDATE":
            router.push(`/bookings/${notification.referenceId}`);
            break;
          case "NEW_MESSAGE":
            router.push(`/messages?bookingId=${notification.referenceId}`);
            break;
          case "REVIEW":
            router.push(`/reviews/${notification.referenceId}`);
            break;
        }
      }
    },
    [router] // Only router as dependency
  );

  const showToastNotification = useCallback(
    (notification: Notification) => {
      toast(notification.title, {
        description: notification.message,
        action: {
          label: "View",
          onClick: () => handleNotificationClick(notification.id),
        },
      });
    },
    [handleNotificationClick]
  );

  useEffect(() => {
    if (!session?.user?.id) {
      setIsLoading(false);
      return;
    }

    const fetchNotifications = async () => {
      try {
        const res = await fetch(`/api/notifications`);

        if (!res.ok) {
          throw new Error("Failed to fetch notifications");
        }

        const data = await res.json();
        if (data.success && data.data) {
          setNotifications(data.data.notifications || []);
          setUnreadCount(data.data.unreadCount || 0);
        }
      } catch (error) {
        console.error("Error fetching notifications:", error);
        setNotifications([]);
        setUnreadCount(0);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotifications();

    const channel = pusherClient.subscribe(`notifications-${session.user.id}`);

    const handleNewNotification = (notification: Notification) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
      showToastNotification(notification);
    };

    channel.bind("new-notification", handleNewNotification);

    return () => {
      channel.unbind_all();
      channel.unsubscribe();
    };
  }, [session?.user?.id]); // Removed showToastNotification from dependencies

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 relative">
          <BellIcon className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
              {unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-80 py-5 shadow shadow-black bg-white"
        align="end"
      >
        <div className="p-2 border-b">
          <h3 className="font-medium text-center">Notifications</h3>
        </div>
        <div className="max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="p-4 text-center text-gray-500">Loading...</div>
          ) : notifications.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              No notifications
            </div>
          ) : (
            notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onClick={handleNotificationClick}
              />
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

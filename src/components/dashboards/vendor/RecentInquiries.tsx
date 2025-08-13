import React, { useEffect, useState } from "react";
import { Mail } from "lucide-react";
import Card from "@/components/ui/cards/Card";
import { useToast } from "@/components/toast-provider";

interface Inquiry {
  id: string;
  name: string;
  message: string;
  email: string;
  date: string;
  status: "New" | "Responded" | "Pending";
}

const RecentInquiries = () => {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchInquiries = async () => {
      try {
        const response = await fetch("/api/vendor/messages?limit=3");
        if (!response.ok) throw new Error("Failed to fetch inquiries");
        const { data } = await response.json();
        setInquiries(data);
      } catch (error) {
        toast({
          message:
            error instanceof Error ? error.message : "Failed to load inquiries",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchInquiries();
  }, [toast]);

  if (loading) {
    return (
      <Card title="Recent Inquiries" icon={<Mail className="h-5 w-5" />}>
        <div className="space-y-4">
          {[1, 2, 3].map((id) => (
            <div
              key={id}
              className="border-b border-gray-200 pb-4 last:border-0 h-20 animate-pulse"
            ></div>
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card title="Recent Inquiries" icon={<Mail className="h-5 w-5" />}>
      <div className="space-y-4">
        {inquiries.length === 0 && (
          <div className="text-center text-gray-500">No inquiries found.</div>
        )}

        {inquiries.map((inquiry) => (
          <div
            key={inquiry.id}
            className="border-b border-gray-200 pb-4 last:border-0"
          >
            <div className="flex justify-between">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                {inquiry.name}
              </h3>
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  inquiry.status === "New"
                    ? "bg-blue-100 text-blue-800"
                    : inquiry.status === "Responded"
                    ? "bg-green-100 text-green-800"
                    : "bg-yellow-100 text-yellow-800"
                }`}
              >
                {inquiry.status}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-1">{inquiry.message}</p>
            <p className="text-xs text-gray-400 mt-2">
              {new Date(inquiry.date).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default RecentInquiries;

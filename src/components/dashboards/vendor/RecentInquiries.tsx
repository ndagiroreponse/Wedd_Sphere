import React from "react";
import { Mail } from "lucide-react";
import Card from "@/components/ui/cards/Card";

const inquiries = [
  {
    id: 1,
    name: "Sarah Johnson",
    date: "2023-11-01",
    message: "Interested in your wedding photography package",
    status: "New",
  },
  {
    id: 2,
    name: "Michael Brown",
    date: "2023-10-28",
    message: "Looking for venue availability in December",
    status: "Responded",
  },
  {
    id: 3,
    name: "Emily Davis",
    date: "2023-10-25",
    message: "Question about catering options",
    status: "Pending",
  },
];

const RecentInquiries = () => {
  return (
    <Card title="Recent Inquiries" icon={<Mail className="h-5 w-5" />}>
      <div className="space-y-4">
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

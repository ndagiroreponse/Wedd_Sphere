import { Metadata } from "next";
import VendorMessagescomponent from "@/components/dashboards/messaging/VendorMessagescomponent";

export const metadata: Metadata = {
  title: "Messages | Vendor Dashboard",
  description: "Communicate with your clients",
};

export default function VendorMessagesPage() {
  return <VendorMessagescomponent />;
}

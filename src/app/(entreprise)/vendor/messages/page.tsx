import { Metadata } from "next";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { MessageInbox } from "@/components/dashboards/messaging/MessageInbox";
import { ConversationView } from "@/components/dashboards/messaging/ConversationView";

export const metadata: Metadata = {
  title: "Messages | Vendor Dashboard",
  description: "Communicate with your clients",
};

export default function VendorMessagesPage() {
  return (
    <div className="h-full">
      <h1 className="text-2xl font-bold mb-6">Messages</h1>
      <div className="border rounded-lg h-[calc(100vh-180px)]">
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize={30} minSize={25}>
            <MessageInbox />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={70}>
            <ConversationView />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}

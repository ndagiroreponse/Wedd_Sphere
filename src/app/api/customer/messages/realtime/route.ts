// src/app/api/customer/messages/realtime/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { pusherServer } from "@/lib/pusher";
import { z } from "zod";

// Validation schema
const authSchema = z.object({
  socket_id: z.string(),
  channel_name: z.string().regex(/^presence-/),
});

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  if (!token?.id) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const { socket_id: socketId, channel_name: channelName } =
      authSchema.parse(body);

    const presenceData = {
      user_id: token.id,
      user_info: {
        name: token.name || "Anonymous",
        email: token.email || undefined,
        image: token.picture || undefined,
      },
    };

    const authResponse = pusherServer.authorizeChannel(
      socketId,
      channelName,
      presenceData
    );

    return NextResponse.json(authResponse);
  } catch (error) {
    console.error("Pusher auth error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Invalid request data", errors: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Authentication failed",
      },
      { status: 500 }
    );
  }
}

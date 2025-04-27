import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { pusherServer } from "@/lib/pusher";

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { socketId, channelName } = await req.json();

    const presenceData = {
      user_id: token.id,
      user_info: {
        name: token.name,
        email: token.email,
      },
    };

    const authResponse = pusherServer.authorizeChannel(
      socketId,
      channelName,
      presenceData
    );

    return NextResponse.json(authResponse);
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

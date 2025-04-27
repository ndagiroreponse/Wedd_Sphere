"use server";

import { getServerSession } from "next-auth";
import { sendEmail } from "@/lib/email";
import prisma from "../../prisma/client";
import authOptions from "@/app/api/auth/authOptions";

export const referFriend = async (vendorId: string, email: string) => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session.user.email) {
    throw new Error("Unauthorized");
  }

  if (!email) {
    throw new Error("Email is required");
  }

  const vendor = await prisma.user.findUnique({
    where: { id: vendorId, role: "VENDOR" },
  });

  if (!vendor) {
    throw new Error("Vendor not found");
  }

  // Save referral in database
  await prisma.referral.create({
    data: {
      referredBy: session.user.id,
      referralCode: email,
      vendorId,
    },
  });

  // Send email
  await sendEmail({
    to: email,
    subject: `${session.user.name} recommended a wedding vendor to you`,
    html: `
      <p>Hi there,</p>
      <p>Your friend ${
        session.user.name
      } thought you might be interested in this wedding vendor:</p>
      <p><strong>${vendor.businessName || vendor.name}</strong></p>
      <p>${vendor.description}</p>
      <p><a href="${process.env.NEXT_PUBLIC_SITE_URL}/vendors/${
      vendor.id
    }">View vendor details</a></p>
      <p>Best regards,<br/>The Wedding Marketplace Team</p>
    `,
  });
};

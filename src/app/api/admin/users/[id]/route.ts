import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../../prisma/client";
import bcrypt from "bcryptjs";
import { Prisma, Role } from "@prisma/client";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = (await params).id;
  const token = await getToken({ req });

  if (!token || token.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const token = await getToken({ req });

  if (!token || token.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const id = (await params).id;
    const formData = await req.formData();

    const body = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      password: (formData.get("password") as string) || undefined,
      role: formData.get("role"),
      phone: (formData.get("phone") as string) || null,
      image: (formData.get("image") as string) || null,
      interests: JSON.parse(
        (formData.get("interests") as string) || "[]",
      ) as string[],
      emailVerified: formData.get("emailVerified")
        ? new Date(formData.get("emailVerified") as string)
        : null,
      phoneVerified: formData.get("phoneVerified")
        ? new Date(formData.get("phoneVerified") as string)
        : null,
    };

    // Validate input
    if (!body.email || !body.name) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Check if email is being changed to one that already exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const emailUser = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (emailUser && emailUser.id !== id) {
      return NextResponse.json(
        { error: "Email already in use" },
        { status: 400 },
      );
    }

    const updateData: Prisma.UserUpdateInput = {
      name: body.name,
      email: body.email,
      role: body.role as Role,
      phone: body.phone,
      image: body.image,
      interests: body.interests,
      emailVerified: body.emailVerified,
      phoneVerified: body.phoneVerified,
    };

    // Handle verification dates
    const emailVerified = formData.get("emailVerified") as string;
    const phoneVerified = formData.get("phoneVerified") as string;

    if (emailVerified) {
      updateData.emailVerified = new Date(emailVerified);
    }
    if (phoneVerified) {
      updateData.phoneVerified = new Date(phoneVerified);
    }

    // Only update password if provided
    if (body.password) {
      updateData.password = await bcrypt.hash(body.password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ success: true, data: updatedUser });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = (await params).id;
  const token = await getToken({ req });

  if (!token || token.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 },
      );
    }

    // Prevent admin from deleting themselves
    if (user.id === token.id) {
      return NextResponse.json(
        { success: false, message: "Cannot delete your own account" },
        { status: 400 },
      );
    }

    // Delete in order of dependencies (reverse of creation order)

    // 1. Delete messages and conversations
    await prisma.message.deleteMany({
      where: {
        OR: [{ senderId: id }, { receiverId: id }],
      },
    });

    await prisma.conversation.deleteMany({
      where: {
        OR: [{ user1Id: id }, { user2Id: id }],
      },
    });

    // 2. Delete bookings and related data
    const bookings = await prisma.booking.findMany({
      where: {
        OR: [{ customerId: id }, { vendorId: id }],
      },
      select: { id: true },
    });

    const bookingIds = bookings.map((b) => b.id);

    if (bookingIds.length > 0) {
      // Delete BookingService records
      await prisma.bookingService.deleteMany({
        where: { bookingId: { in: bookingIds } },
      });

      // Delete reviews for these bookings
      await prisma.review.deleteMany({
        where: { bookingId: { in: bookingIds } },
      });
    }

    // 3. Delete reviews (both as vendor and as reviewer/customer)
    await prisma.review.deleteMany({
      where: {
        OR: [
          { vendorId: id }, // Reviews about this vendor
          { customerId: id }, // Reviews created by this user
        ],
      },
    });

    // 4. Delete payments and payment services
    const userPayments = await prisma.payment.findMany({
      where: {
        OR: [{ customerId: id }, { vendorId: id }],
      },
      select: { id: true },
    });

    const paymentIds = userPayments.map((p) => p.id);

    if (paymentIds.length > 0) {
      await prisma.paymentService.deleteMany({
        where: { paymentId: { in: paymentIds } },
      });

      await prisma.payment.deleteMany({
        where: { id: { in: paymentIds } },
      });
    }

    // 5. Delete bookings (now safe to delete)
    if (bookingIds.length > 0) {
      await prisma.booking.deleteMany({
        where: { id: { in: bookingIds } },
      });
    }

    // 6. Delete vendor/service related data
    await prisma.service.deleteMany({
      where: { vendorId: id },
    });

    await prisma.pricing.deleteMany({
      where: { vendorId: id },
    });

    await prisma.availability.deleteMany({
      where: { vendorId: id },
    });

    // 7. Delete social links and location
    await prisma.socialLink.deleteMany({
      where: { vendorId: id },
    });

    await prisma.location.deleteMany({
      where: { vendorId: id },
    });

    // 8. Delete favorites, checklists, checklist items
    await prisma.favorite.deleteMany({
      where: { customerId: id },
    });

    await prisma.checklistItem.deleteMany({
      where: { vendorId: id },
    });

    await prisma.checklist.deleteMany({
      where: {
        OR: [{ customerId: id }, { vendorId: id }],
      },
    });

    // 9. Delete notifications
    await prisma.notification.deleteMany({
      where: { userId: id },
    });

    // 10. Delete referrals
    await prisma.referral.deleteMany({
      where: { vendorId: id },
    });

    // 11. Delete budgets and weddings
    await prisma.budget.deleteMany({
      where: { userId: id },
    });

    await prisma.wedding.deleteMany({
      where: { customerId: id },
    });

    // 12. Delete inspiration favorites and inspirations
    await prisma.inspirationFavorite.deleteMany({
      where: { customerId: id },
    });

    await prisma.inspiration.deleteMany({
      where: { createdById: id },
    });

    // 13. Delete auth-related data
    await prisma.account.deleteMany({
      where: { userId: id },
    });

    await prisma.session.deleteMany({
      where: { userId: id },
    });

    // 14. Finally delete the user
    await prisma.user.delete({
      where: { id },
    });

    return NextResponse.json(
      { success: true, message: "User deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

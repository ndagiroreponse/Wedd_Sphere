// model User {
//   id            String    @id @default(auto()) @map("_id") @db.ObjectId
//   name          String?
//   email         String?   @unique
//   emailVerified DateTime?
//   image         String?
//   phone         String?   @unique
//   phoneVerified DateTime?
//   password      String?
//   role          Role      @default(CUSTOMER)
//   createdAt     DateTime  @default(now())
//   updatedAt     DateTime  @updatedAt

//   // Relationships
//   vendorProfile    Vendor?
//   customerProfile  Customer?
//   accounts         Account[]
//   sessions         Session[]
//   Authenticator    Authenticator[]
//   messagesSent     Message[]       @relation("sender")
//   messagesReceived Message[]       @relation("receiver")
//   notifications    Notification[]  @relation("UserNotifications")
// }

// enum Role {
//   CUSTOMER
//   VENDOR
//   ADMIN
// }

export interface User {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "VENDOR" | "ADMIN";
  createdAt: Date;
  updatedAt: Date;
}

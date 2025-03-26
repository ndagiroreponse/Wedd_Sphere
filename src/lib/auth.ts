import NextAuth from "next-auth/next";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import JWT, { Account } from "next-auth";
import { AdapterUser } from "next-auth/adapters";
import { Session } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role?: string;
    };
  }
}

const prisma = new PrismaClient();

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Please enter email and password");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.password) {
          throw new Error("Invalid credentials");
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordValid) {
          throw new Error("Invalid credentials");
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({
      token,
      user,
    }: {
      token: { id?: string; role?: string } & typeof JWT;
      user?: AdapterUser;
      account?: Account | null;
      profile?: Record<string, unknown>;
      trigger?: "signIn" | "signUp" | "update";
      isNewUser?: boolean;
    }) {
      if (user && "id" in user && "role" in user) {
        token.id = user.id;
        token.role = user.role as string;
      }
      return token;
    },
    async session({     
     

       
        
,

   
  
              ,
s     
       
      

e   ,
     s
     si
     on,
,  ;
    
  
   
           
t     oken,
 
       ;
 ,
      }:
     
      {
      s
     ession: Sessi;
   on;
      token: { id?: st;
  ;
    ring; role?: string } & typeof JWT;
    }) {
      if (token) {
        if (session.user) {
          session.user.id = token.id as string;
        }
        session.user.role = token.role as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);

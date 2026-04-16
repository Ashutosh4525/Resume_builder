// import GoogleProvider from "next-auth/providers/google";
// import { connectDB } from "@/lib/db";
// import User from "@/models/user.model";

// export const authOptions = {
//   // debug: process.env.NODE_ENV !== "development",
//   trustHost: false,
//   secret: process.env.NEXTAUTH_SECRET,
//   useSecureCookies: process.env.NODE_ENV === "production",
//   session: {
//     strategy: "jwt",
//   },
//   pages: {
//     // Avoid NextAuth's default intermediate UI pages.
//     signIn: "/login",
//     error: "/login",
//   },
//   providers: [
//     GoogleProvider({
//       clientId: process.env.GOOGLE_CLIENT_ID,
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET,
//       authorization: {
//         params: {
//           prompt: "select_account",
//         },
//       },
//     }),
//   ],
//   callbacks: {
//     async signIn({ user, account }) {
//       if (account?.provider !== "google") return true;
//       if (!user?.email) return true;

//       // Best-effort DB sync. A DB failure should not block OAuth sign-in,
//       // otherwise the UX becomes "redirect loop / refresh".
//       try {
//         await connectDB();
//         await User.updateOne(
//           { email: user.email },
//           {
//             $setOnInsert: {
//               email: user.email,
//               provider: "google",
//               passwordHash: null,
//             },
//             $set: {
//               name: user.name || "",
//               image: user.image || "",
//               // provider: "google",
//             },
//           },
//           { upsert: true }
//         );
//       } catch (error) {
//         console.error("[next-auth] signIn DB sync failed:", error);
//       }

//       return true;
//     },

//     async jwt({ token, user }) {
//       if (user?.email) token.email = user.email;

//       // Attach our Mongo user id to the JWT once, so the client session has a stable id.
//       if (!token?.uid && token?.email) {
//         try {
//           await connectDB();
//           const dbUser = await User.findOne({ email: token.email }).select("_id");
//           if (dbUser) token.uid = dbUser._id.toString();
//         } catch (error) {
//           console.error("[next-auth] jwt DB lookup failed:", error);
//         }
//       }

//       return token;
//     },

//     async session({ session, token }) {
//       if (session?.user) {
//         if (token?.uid) session.user.id = token.uid;
//         if (token?.email && !session.user.email) session.user.email = token.email;
//       }
//       return session;
//     },
//   },
// };
import GoogleProvider from "next-auth/providers/google";
import { connectDB } from "@/lib/db";
import User from "@/models/user.model";

export const authOptions = {
  // 🔇 Disable noisy logs (enable manually if needed)
  debug: false,

  // 🔐 Safer config
  trustHost: process.env.NODE_ENV === "development",
  secret: process.env.NEXTAUTH_SECRET,
  useSecureCookies: process.env.NODE_ENV === "production",

  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
  ],

  callbacks: {
    /**
     * ✅ SIGN IN (FIXED)
     */
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;

      // ❌ Block invalid users
      if (!user?.email) return false;

      try {
        await connectDB();

        await User.updateOne(
          { email: user.email },
          {
            // ✅ ONLY used when creating new user
            $setOnInsert: {
              email: user.email,
              provider: "google",
              passwordHash: null,
            },

            // ✅ ALWAYS update these
            $set: {
              name: user.name || "",
              image: user.image || "",
            },
          },
          { upsert: true }
        );
      } catch (error) {
        if (process.env.NODE_ENV === "development") {
          console.error("[next-auth] signIn DB sync failed:", error);
        }
      }

      return true;
    },

    /**
     * ✅ JWT (OPTIMIZED - DB only on login)
     */
    async jwt({ token, user }) {
      // Runs only on login
      if (user) {
        token.email = user.email;

        try {
          await connectDB();
          const dbUser = await User.findOne({ email: user.email }).select("_id");

          if (dbUser) {
            token.uid = dbUser._id.toString();
          }
        } catch (error) {
          if (process.env.NODE_ENV === "development") {
            console.error("[next-auth] jwt DB lookup failed:", error);
          }
        }
      }

      return token;
    },

    /**
     * ✅ SESSION (clean mapping)
     */
    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.uid || null;
        session.user.email = token.email || null;
      }

      return session;
    },
  },
};
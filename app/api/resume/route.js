import { connectDB } from "@/lib/db";
import Resume from "@/models/Resume";
import User from "@/models/user.model";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { getUserFromAccessToken } from "@/lib/tokenAuth";
import { assertCsrf } from "@/lib/csrf";
import { sanitizeTemplateConfig } from "@/lib/templateConfig";

async function resolveUserId(session) {
  if (session?.user?.id) return session.user.id;

  if (!session?.user?.email) return null;

  const user = await User.findOne({ email: session.user.email }).select("_id");
  return user?._id?.toString() || null;
}

// export async function POST(req) {
//   try {

//     const session = await getServerSession();

//     if (!session) {
//       return Response.json({
//         success: false,
//         error: "Unauthorized",
//       });
//     }

//     await connectDB();

//     const body = await req.json();

//     const resume = await Resume.create({
//       ...body,
//       userId: session.user.email,
//   });

//     return Response.json({ success: true, data: resume });
//   } catch (error) {
//     return Response.json({ success: false, error: error.message });
//   }
// }

export async function POST(req) {
  try {
    await assertCsrf(req);
    const tokenAuth = await getUserFromAccessToken(req);
    const session = tokenAuth ? null : await getServerSession(authOptions);

    if (!tokenAuth && !session) {
      return Response.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const userId = tokenAuth?.userId || (await resolveUserId(session));

    if (!userId) {
      return Response.json(
        { success: false, error: "User record not found" },
        { status: 401 }
      );
    }

    const body = await req.json();

    const resume = await Resume.create({
      ...body,
      userId,
      templateConfig: body?.templateId === "custom" ? sanitizeTemplateConfig(body?.templateConfig) : null,
    });

    return Response.json({ success: true, data: resume });
  } catch (error) {
    const status = error?.message?.toLowerCase?.().includes("csrf") ? 403 : 500;
    return Response.json(
      { success: false, error: error.message },
      { status }
    );
  }
}

// export async function GET(req) {
//   try {

//     const session = await getServerSession();

//     if (!session) {
//       return Response.json({ success: false });
//     }

//     await connectDB();

//     const { searchParams } = new URL(req.url);
//     const search = searchParams.get("search");

//     let query = {};

//     if (search) {
//       query.$text = { $search: search };
//     }

//     const resumes = await Resume.find({userId: session.user.email,query}).sort({ createdAt: -1 });

//     return Response.json({ success: true, data: resumes });
//   } catch (error) {
//     return Response.json({ success: false, error: error.message });
//   }
// }

export async function GET(req) {
  try {
    const tokenAuth = await getUserFromAccessToken(req);
    const session = tokenAuth ? null : await getServerSession(authOptions);

    if (!tokenAuth && !session) {
      return Response.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const userId = tokenAuth?.userId || (await resolveUserId(session));

    if (!userId) {
      return Response.json(
        { success: false, error: "User record not found" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");

    let query = {};

    if (search) {
      query.$text = { $search: search };
    }

    const resumes = await Resume.find({
      userId,
      ...query,
    }).sort({ createdAt: -1 });

    return Response.json({ success: true, data: resumes });
  } catch (error) {
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

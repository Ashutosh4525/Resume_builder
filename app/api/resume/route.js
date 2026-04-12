import { connectDB } from "@/lib/db";
import Resume from "@/models/Resume";

export async function POST(req) {
  try {
    await connectDB();

    const body = await req.json();

    const resume = await Resume.create(body);

    return Response.json({ success: true, data: resume });
  } catch (error) {
    return Response.json({ success: false, error: error.message });
  }
}

export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");

    let query = {};

    if (search) {
      query.$text = { $search: search };
    }

    const resumes = await Resume.find(query).sort({ createdAt: -1 });

    return Response.json({ success: true, data: resumes });
  } catch (error) {
    return Response.json({ success: false, error: error.message });
  }
}
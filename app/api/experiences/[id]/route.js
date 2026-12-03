import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Experience from "@/models/Experience";

// PATCH /api/experiences/:id
// body { action: "helpful" }                      -> anyone: +1 helpful vote
// body { action: "verify", verified: true|false } -> reviewer only (x-reviewer-key header)
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return NextResponse.json({ message: "Invalid ID" }, { status: 400 });
    const body = await request.json();

    if (body.action === "helpful") {
      await connectDB();
      const updated = await Experience.findByIdAndUpdate(id, { $inc: { helpfulCount: 1 } }, { new: true });
      if (!updated) return NextResponse.json({ message: "Experience not found" }, { status: 404 });
      return NextResponse.json({ success: true, data: updated });
    }

    if (body.action === "verify") {
      const reviewerKey = request.headers.get("x-reviewer-key");
      if (!process.env.REVIEWER_KEY || reviewerKey !== process.env.REVIEWER_KEY) {
        return NextResponse.json({ message: "Reviewer access denied" }, { status: 401 });
      }
      await connectDB();
      const updated = await Experience.findByIdAndUpdate(id, { verified: Boolean(body.verified) }, { new: true });
      if (!updated) return NextResponse.json({ message: "Experience not found" }, { status: 404 });
      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json({ message: "Unknown action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ message: "Could not update experience", error: error.message }, { status: 500 });
  }
}

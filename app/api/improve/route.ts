import { NextResponse } from "next/server";
import mammoth from "mammoth";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.split(".").pop()?.toLowerCase();

    let resumeText = "";

    if (ext === "txt") {
      resumeText = buffer.toString("utf-8");
    }

    else if (ext === "docx") {
      const data = await mammoth.extractRawText({ buffer });
      resumeText = data.value;
    }

    else if (ext === "pdf") {
      const pdfParse = (await import("pdf-parse")).default;

      const data = await pdfParse(buffer);
      resumeText = data.text;
    }

    else {
      return NextResponse.json(
        { error: "Unsupported file type" },
        { status: 400 }
      );
    }

    if (!resumeText.trim()) {
      return NextResponse.json(
        { error: "Could not extract text from file" },
        { status: 400 }
      );
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: `
You are a professional HR expert.

Your task:
1. Improve the resume
2. Give clear bullet-point suggestions
3. Make it concise and professional

Resume:
"""
${resumeText}
"""
        `,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(err);
    }

    const data = await response.json();

    const result =
      data.output?.[0]?.content?.[0]?.text ||
      "No response from AI";

    return NextResponse.json({ result });

  } catch (error) {
    console.error("API error:", error);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
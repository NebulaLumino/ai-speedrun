import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { gameName, category, additional } = await req.json();

    if (!gameName || !category) {
      return NextResponse.json(
        { error: "Game name and category are required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const openai = new OpenAI({
      apiKey,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt =
      "You are an expert speedrunner and speedrun route optimizer. Generate an optimized speedrun route based on the user's inputs. Include: Route Overview & Estimated Time, Level-by-Level / Section-by-Section breakdown, Time-Saving Strategies per section, Recommended Glitches & Tricks (with timing impact), Movement Optimization tips, Wrong Warp / Sequence Break opportunities if applicable, Equipment / Upgrade Priority, and Practice Segment Suggestions. Use markdown with clear headers.";

    const userPrompt =
      `Game: ${gameName}\n` +
      `Category: ${category}\n` +
      `Additional Notes: ${additional || "None"}\n\n` +
      `Generate an optimized speedrun route with time-saving strategies and glitch recommendations.`;

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 2500,
      temperature: 0.85,
    });

    const output = completion.choices[0]?.message?.content || "";

    return NextResponse.json({ output });
  } catch (error: unknown) {
    console.error("Generate error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

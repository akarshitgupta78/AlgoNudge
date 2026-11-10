import { GoogleGenerativeAI } from '@google/generative-ai';

export interface ProblemHints {
  summary: string;
  hints: [
    { level: 1; title: string; content: string },
    { level: 2; title: string; content: string },
    { level: 3; title: string; content: string }
  ];
  concepts?: string[];
}

export const SYSTEM_PROMPT = `You are an expert competitive programming and technical interview coach.
Your job is to guide students to discover the solution on their own without spoiling the fun or the code.

Given a problem statement, return a strict JSON object with:
1. "summary": A crystal-clear summary of the core objective in 2-3 simple sentences. Strip away any unnecessary backstory or fluff.
2. "hints": An array of exactly 3 progressive hints:
   - Level 1: Core Insight / Concept (Identify the underlying pattern, math property, or data structure).
   - Level 2: Algorithmic Direction (Suggest a general approach or intuition without writing code or giving the exact final algorithm).
   - Level 3: Edge Cases & Constraints (Point out subtle edge cases, off-by-one pitfalls, or critical time/space complexity bottlenecks).
3. "concepts": An array of 2-4 short tags (e.g. ["Two Pointers", "Greedy", "Prefix Sums"]).

STRICT RULES:
- DO NOT write any code, pseudo-code, or complete implementation.
- DO NOT reveal the complete solution directly.
- The output MUST be valid JSON adhering strictly to the schema.`;

const JSON_SCHEMA_EXAMPLE = `{
  "summary": "You are given an array of integers and a target sum. You need to find the indices of the two numbers that add up to the target.",
  "hints": [
    {
      "level": 1,
      "title": "Pattern Recognition",
      "content": "Notice that for each number x, you are looking for target - x in the rest of the array."
    },
    {
      "level": 2,
      "title": "Approach & Data Structure",
      "content": "Instead of checking all pairs in quadratic time, consider trading space for speed by storing previously seen elements in a hash map."
    },
    {
      "level": 3,
      "title": "Edge Cases & Constraints",
      "content": "Watch out for using the same element twice (e.g., target is 6 and the array contains a single 3)."
    }
  ],
  "concepts": ["Hash Table", "Array", "Two Pointers"]
}`;

export async function generateHintsWithGemini(
  apiKey: string,
  problemText: string,
  modelName: string = import.meta.env.VITE_GEMINI_MODEL || 'gemini-3.5-flash'
): Promise<ProblemHints> {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('Please configure your Gemini API Key first.');
  }

  if (!problemText || problemText.trim().length < 10) {
    throw new Error('Problem text is too short to analyze.');
  }

  const genAI = new GoogleGenerativeAI(apiKey.trim());
  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.2,
    },
    systemInstruction: SYSTEM_PROMPT,
  });

  const prompt = `Analyze this problem statement and provide progressive hints in JSON according to this structure:\n${JSON_SCHEMA_EXAMPLE}\n\nPROBLEM STATEMENT:\n"""\n${problemText}\n"""`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const rawText = response.text();

  try {
    const cleaned = rawText.trim().replace(/^```json\s*/i, '').replace(/\s*```$/i, '');
    const parsed = JSON.parse(cleaned) as ProblemHints;
    return parsed;
  } catch (err) {
    console.error('Failed to parse Gemini response as JSON:', rawText);
    throw new Error('The AI model returned an invalid format. Please try again.');
  }
}


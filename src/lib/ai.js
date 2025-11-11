import { GoogleGenerativeAI } from "@google/generative-ai";
import { supabase } from "./supabase";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

// Function: analyze students' grades for a subject
export async function studentsAnalyzer(subjectId) {
  try {
    // 🧩 1. Fetch subject name
    const { data: subject } = await supabase
      .from("subjects")
      .select("title")
      .eq("id", subjectId)
      .single();

    // 🧩 2. Fetch students + grades for this subject
    const { data: gradesData } = await supabase
      .from("grades")
      .select(`
        prelim,
        midterm,
        semifinal,
        final,
        students(name)
      `)
      .eq("subject_id", subjectId);

    if (!gradesData || gradesData.length === 0) {
      return { analysis: "" };
    }

    // 🧠 3. Prepare the data for Gemini
    const textData = gradesData
      .map((g) => 
        `${g.students.name}: Prelim=${g.prelim}, Midterm=${g.midterm}, Semifinal=${g.semifinal}, Final=${g.final}`
      )
      .join("\n");

    const prompt = `
You are an educational data analyst. Analyze the student performance for the subject "${subject.title}".
Grades data:
${textData}

Provide a JSON result in this format:
{
  "analysis": "your summary here",
  "passedStudents": [],
  "failedStudents": []
}
`;

    // 🤖 4. Send to Gemini
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // 🧩 5. Try to parse the JSON response
    try {
      return JSON.parse(response);
    } catch {
      return { analysis: response };
    }
  } catch (err) {
    console.error("AI analysis error:", err);
    return { analysis: "Error analyzing student performance." };
  }
}

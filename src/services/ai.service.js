const {GoogleGenAI}  = require("@google/genai");
const {z} = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema");
const { resume, jobDescription, selfDescription } = require("./temp");
const puppeteer = require("puppeteer")

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});


const interviewReport = z.object({
    matchScore: z.number().describe("the match score between the candidate and the job description"), 
    technicalQuestionSchema : z.array(z.object({
         question: z.string().describe("the technical question can be asked during the interview"),
         intension : z.string().describe("the intension behind asking the technical question"),
         answer : z.string().describe("how to answer this question, what point to cover, what apporches to take etc ")
    })).describe("5-7 technical questions that can be asked during the interview").min(5).max(7),
    behaviourQuestionSchema: z.array(
      z.object({
        question: z.string().describe("the behaviour question can be asked during the interview"),
        intension: z.string().describe("the intension behind asking the behaviour question"),
        answer: z.string().describe("how to answer this question, what points to cover and approaches")
      })
    ).describe("3-4 behavioural questions for the interview").min(3).max(4),
    skillGapSchema: z.array(   
      z.object({
        skill: z.string().describe("the skill that the candidate is lacking"),
        severity: z.enum(["low", "medium", "high"]).describe("the severity of the skill gap")
      })
    ).describe("4-6 skill gaps the candidate has").min(3).max(6),

preparationPlan: z.array(
  z.object({
    day: z.number().describe("day number in the preparation plan, starting from 1"),
    focus: z.string().describe("focus for this day in prep plan eg, data structure, system design"),
    tasks: z.array(z.string()).describe("tasks to perform")
  })
).describe(`7 day interview preparation plan in array of object with minimum 3 tasks per day`).length(7),
title:z.string().describe("a title for the interview report, it should be concise and reflect the overall assessment of the candidate based on the analysis of resume, job description and self description")
})



const generateInterviewreport = async({resume, jobDescription, selfDescription})=>{

 const prompt = `
You are an expert AI interview coach. Analyze the candidate and generate a comprehensive interview report.

Job Description:
${jobDescription}

Resume:
${resume}

Self Description:
${selfDescription}

Return ONLY JSON in this format:

{
 "title": "A concise title reflecting the overall assessment (e.g., 'Strong Backend Candidate with Growth Potential')",
 "matchScore": number between 0-100,
 "technicalQuestionSchema":[
   { "question":"specific technical question", "intension":"why this is asked", "answer":"detailed answer with key points" }
 ],
 "behaviourQuestionSchema":[
   { "question":"behavior question", "intension":"why this is asked", "answer":"how to answer this question" }
 ],
 "skillGapSchema":[
   { "skill":"skill name", "severity":"low|medium|high" }
 ],
 "preparationPlan":[
   { "day":1, "focus":"focus area", "tasks":["task 1","task 2","task 3"] }
 ]
}

Requirements:
- title: MUST generate 1 title
- matchScore: 1 score (0-100)
- technicalQuestionSchema: MUST have 5-7 items
- behaviourQuestionSchema: MUST have 3-4 items
- skillGapSchema: MUST have 3-6 items
- preparationPlan: MUST have exactly 7 items (days 1-7)

Do NOT return markdown.
Do NOT return explanation.
Return ONLY valid JSON.
`;


const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: prompt,
  config: {
    responseMimeType: "application/json",
    // responseJsonSchema: zodToJsonSchema(interviewReport),
  },
});

const text = response.candidates?.[0]?.content?.parts?.[0]?.text;

if (!text) {
  throw new Error("AI returned empty response");
}

const parsed = JSON.parse(text);


if (!parsed.title) {
  parsed.title = "Interview Assessment Report";
}


return parsed;

// return JSON.parse(response.text)
// return response.json
}

const generatePdfToHtml = async(htmlContent)=>{
  const browser = await puppeteer.launch();
const page = await browser.newPage();
await page.setContent(htmlContent);

const pdfBuffer = await page.pdf({ format: 'A4' });
await browser.close();

return Buffer.from(pdfBuffer)


}

const generateResumePdf = async({resume, jobDescription, selfDescription })=>{
  const resumePdfContent = z.object({
    html: z.string().describe("the HTML content of the resume PDF, it should be a well formatted and structured representation of the resume that can be easily converted to PDF format")
  })

  const prompt = `
Return ONLY JSON like this:

{
 "html": "<html>FULL RESUME HTML</html>"
}

Use the following resume data:

Resume: ${resume}
Job Description: ${jobDescription}
Self Description: ${selfDescription}
`

const response = await ai.models.generateContent({
  model:"gemini-2.5-flash",
  contents:prompt,
  config:{
    responseMimeType:"application/json",
    responseJsonSchema: zodToJsonSchema(resumePdfContent),
  }
})
const json = JSON.parse(response.candidates[0].content.parts[0].text)
console.log("AI RESPONSE:", response.candidates[0].content.parts[0].text)
// console.log("json", json)
const pdfBuffer = await generatePdfToHtml(json.html)
console.log("pdfBuffer", pdfBuffer)
return pdfBuffer

}

module.exports = {generateInterviewreport, generatePdfToHtml, generateResumePdf}
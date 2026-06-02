const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateCompletion = async (prompt) => {
  try {
    // For text-only input, use the gemini-2.5-flash model, which is free and fast
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    return { content: text };
  } catch (error) {
    console.error("Error generating completion from Gemini:", error);
    throw error;
  }
};

const generateInterviewQuestions = async (role, difficulty, topic, company, skills = []) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    let difficultyGuidelines = "";
    if (difficulty.toLowerCase() === 'easy') {
      difficultyGuidelines = `
      Usually asked for: Freshers, Internships, Small companies
      Focus: Basics, Simple coding, Core concepts
      Examples: Array/string problems, Basic SQL, Simple API questions, HTML/CSS/JavaScript fundamentals
      Example question: "What is the difference between == and === in JavaScript?"`;
    } else if (difficulty.toLowerCase() === 'medium') {
      difficultyGuidelines = `
      Usually asked by: Product companies, Mid-level startups
      Focus: Problem solving, Real project understanding, Optimized solutions
      Examples: API design, React state management, Authentication flow, Database relationships, Medium DSA problems
      Example question: "Design a login system using JWT."`;
    } else if (difficulty.toLowerCase() === 'hard') {
      difficultyGuidelines = `
      Usually asked by: Top product companies, High-paying companies
      Focus: Advanced algorithms, Scalability, System design, Deep optimization
      Examples: Complex DSA, Distributed systems, Concurrency, Performance optimization
      Example question: "Design a scalable ticket booking system handling 1 million users."`;
    }

    const companyPreset = company ? `\n      Company Style Preset: ${company}` : "";
    const skillsPreset = skills && skills.length > 0 ? `\n      Candidate Skills: ${skills.join(', ')}\n      Please heavily tailor the questions to test the candidate's proficiency in these specific skills.` : "";

    const prompt = `
      You are an expert technical interviewer. Generate a list of 10 to 15 interview questions.
      Role: ${role}
      Difficulty Level: ${difficulty}
      Topic: ${topic}${companyPreset}${skillsPreset}
      
      Difficulty Guidelines:
      ${difficultyGuidelines}
      
      Return ONLY a JSON array of objects. Do not include any markdown formatting like \`\`\`json.
      Each object must have the following structure:
      {
        "text": "The interview question",
        "category": "${topic}",
        "difficulty": "${difficulty}",
        "company": "${company || 'General'}"
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Clean up potential markdown formatting if the model still outputs it
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const questions = JSON.parse(text);
    return questions;
  } catch (error) {
    console.error("Error generating questions from Gemini:", error);
    throw error;
  }
};
const evaluateCandidateAnswer = async (role, experience, difficulty, question, idealAnswer, keyPoints, candidateAnswer) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are an expert technical interviewer.

      Evaluate the candidate's answer based on the interview question and expected answer.

      Interview Details:
      Role: ${role}
      Experience Level: ${experience}
      Difficulty: ${difficulty}

      Question:
      ${question}

      Expected Ideal Answer:
      ${idealAnswer}

      Expected Key Concepts:
      ${keyPoints}

      Candidate Answer:
      ${candidateAnswer}

      Evaluation Rules:
      - Check technical correctness
      - Check whether important concepts are covered
      - Accept different wording if meaning is correct
      - Penalize incorrect technical statements
      - Consider experience level while evaluating
      - Give constructive feedback

      Return ONLY a JSON object. Do not include any markdown formatting like \`\`\`json. Ensure all string values are properly escaped and do not contain raw newline characters.
      The object must have the following structure:
      {
        "score": 8,
        "technicalCorrectness": "Good, but missed a detail...",
        "coveredConcepts": ["Concept A", "Concept B"],
        "missedConcepts": ["Concept C"],
        "feedback": "Constructive feedback for the candidate here."
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Clean up potential markdown formatting if the model still outputs it
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const evaluation = JSON.parse(text);
    return evaluation;
  } catch (error) {
    console.error("Error evaluating answer from Gemini:", error);
    throw error;
  }
};

const generateIdealAnswer = async (role, experience, difficulty, question) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are an expert technical interviewer.

      Generate a high-quality ideal answer and important key concepts for the following interview question.

      Role: ${role}
      Experience Level: ${experience}
      Difficulty: ${difficulty}

      Question:
      ${question}

      Instructions:
      1. Generate a concise but technically accurate ideal answer
      2. Generate important key concepts expected in the answer
      3. Keep the answer appropriate for the experience level
      4. Return ONLY valid JSON

      JSON Format:
      {
        "idealAnswer": "",
        "keyPoints": [
          "",
          "",
          ""
        ]
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Clean up potential markdown formatting
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const idealData = JSON.parse(text);
    return idealData;
  } catch (error) {
    console.error("Error generating ideal answer from Gemini:", error);
    throw error;
  }
};

const generateSessionReport = async (role, experience, interviewData) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are an expert technical interviewer. Review the following interview session data and provide an end-of-session report.

      Role: ${role}
      Experience: ${experience}

      Interview Data:
      ${JSON.stringify(interviewData)}

      Instructions:
      1. Analyze the candidate's answers based on the questions asked.
      2. Provide an overall score out of 100.
      3. Identify key strengths and weaknesses.
      4. Suggest topics for further study.
      5. Return ONLY a valid JSON object. Do not include any markdown formatting like \`\`\`json. Ensure all string values are properly escaped and do not contain raw newline characters.

      JSON Format:
      {
        "overallScore": 85,
        "strengths": ["...", "..."],
        "weaknesses": ["...", "..."],
        "suggestedStudyTopics": ["...", "..."]
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Clean up potential markdown formatting
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const reportData = JSON.parse(text);
    return reportData;
  } catch (error) {
    console.error("Error generating session report from Gemini:", error);
    throw error;
  }
};

const parseResumeData = async (resumeText) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are an expert technical recruiter and resume parser.
      Analyze the following resume text and extract the candidate's primary job role, experience level, and a list of core technical skills.
      
      Map the experience level to one of these EXACT three values: 'easy' (for entry-level/freshers), 'medium' (for mid-level), or 'hard' (for seniors/experts).
      
      Resume Text:
      ${resumeText}
      
      Return ONLY a JSON object. Do not include any markdown formatting like \`\`\`json.
      Ensure all string values are properly escaped.
      
      JSON Format:
      {
        "role": "extracted job role (e.g. Frontend Developer)",
        "experienceLevel": "easy or medium or hard",
        "skills": ["Skill 1", "Skill 2", "Skill 3"]
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Error parsing resume from Gemini:", error);
    throw error;
  }
};

module.exports = {
  generateCompletion,
  generateInterviewQuestions,
  generateIdealAnswer,
  evaluateCandidateAnswer,
  generateSessionReport,
  parseResumeData,
};

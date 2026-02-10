const { GoogleGenerativeAI } = require("@google/generative-ai");
const dotenv = require('dotenv');
dotenv.config();

// Initialize Gemini with your API Key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper to handle JSON extraction from Gemini's markdown-style responses
const parseGeminiJson = (text) => {
  try {
    // Gemini often wraps JSON in ```json ... ``` blocks
    const cleanJson = text.replace(/```json|```/g, "").trim();
    return JSON.parse(cleanJson);
  } catch (e) {
    console.error("JSON Parsing Error:", text);
    return { error: "Failed to parse AI response" };
  }
};

// 1. AI Skill Discovery Assistant
const getSkillRecommendations = async (userQuery, userSkills, userGoals) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const prompt = `
      You are an expert career and skill development advisor. 
      User Query: ${userQuery}
      Current Skills: ${userSkills?.join(', ') || 'None'}
      Goals: ${userGoals || 'Not specified'}
      
      Provide:
      1. Recommended skills to learn (3-5)
      2. Learning path (micro-skills breakdown)
      3. Earning opportunities
      4. Estimated timeline
      
      IMPORTANT: Return ONLY a valid JSON object.
    `;

    const result = await model.generateContent(prompt);
    return parseGeminiJson(result.response.text());
  } catch (error) {
    console.error('Gemini Recommendation Error:', error);
    throw error;
  }
};

// 2. AI Skill Gap Navigator
const analyzeSkillGap = async (currentSkills, targetIncome, timeline) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const prompt = `
      You are a professional skill gap analyzer.
      Current Skills: ${currentSkills?.join(', ') || 'None'}
      Target Monthly Income: ₹${targetIncome}
      Timeline: ${timeline} months
      
      Provide:
      1. Skill gaps (what's missing)
      2. Priority learning order
      3. Time required for each skill
      4. Estimated earning increase
      5. Rental/Service opportunities
      
      IMPORTANT: Return ONLY a valid JSON object.
    `;

    const result = await model.generateContent(prompt);
    return parseGeminiJson(result.response.text());
  } catch (error) {
    console.error('Gap Analysis Error:', error);
    throw error;
  }
};

// 3. AI Chat Support (Context Aware)
// 3. AI Chat Support (Context Aware - FIXED)
const getChatbotResponse = async (req, res) => {
  try {
    const { userMessage, conversationHistory } = req.body;
    
    // 1. Initialize the model with a System Instruction
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash-lite",
      systemInstruction: "You are a helpful assistant for the Skill-X Economy Platform. Focus on skills, learning, and earning."
    });

    // 2. Map OpenAI roles to Gemini roles ('user' or 'model')
    let formattedHistory = conversationHistory.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

    // 3. FIX: Ensure the first message in history is always from the 'user'
    // If the history starts with a 'model' message, remove it.
    while (formattedHistory.length > 0 && formattedHistory[0].role !== 'user') {
      formattedHistory.shift();
    }

    // 4. Start the chat with the cleaned history
    const chat = model.startChat({
      history: formattedHistory,
      generationConfig: { 
        maxOutputTokens: 800,
        temperature: 0.7 
      },
    });

    // 5. Send the new message
    const result = await chat.sendMessage(userMessage);
    const aiReply = result.response.text();

    return res.status(200).json({ 
      success: true, 
      reply: aiReply 
    });
  } catch (error) {
    console.error('Gemini Chat Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
// 4. AI Outcome Validation
const validateOutcome = async (skillName, outcomeDescription, outcomeProof) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const prompt = `
      Skill: ${skillName}
      Outcome Description: ${outcomeDescription}
      Proof: ${outcomeProof}
      
      Validate: Is this proof sufficient for skill mastery? 
      Respond ONLY in this JSON format: {"validated": boolean, "confidence": 0-100, "reason": "string"}
    `;

    const result = await model.generateContent(prompt);
    return parseGeminiJson(result.response.text());
  } catch (error) {
    console.error('Validation Error:', error);
    throw error;
  }
};

// 5. AI Skill Matching
const matchSkillProvider = async (skillRequired, skillLevel, userLocation) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const prompt = `
      You are a skill matching algorithm. 
      Required Skill: ${skillRequired}
      Skill Level: ${skillLevel}
      User Location: ${userLocation}
      
      Provide top 3 mock provider recommendations in JSON format with fields: name, matchScore, locationMatch, and topSkills.
    `;

    const result = await model.generateContent(prompt);
    return parseGeminiJson(result.response.text());
  } catch (error) {
    console.error('Matching Error:', error);
    throw error;
  }
};

module.exports = {
  getSkillRecommendations,
  analyzeSkillGap,
  getChatbotResponse,
  validateOutcome,
  matchSkillProvider
};
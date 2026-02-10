const { OpenAI } = require('openai');
const dotenv = require('dotenv');
dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// AI Skill Discovery Assistant
const getSkillRecommendations = async (userQuery, userSkills, userGoals) => {
  try {
    const message = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are an expert career and skill development advisor. You help users discover skills, create learning paths, and maximize earning potential. Be concise, actionable, and specific.`
        },
        {
          role: 'user',
          content: `User Query: ${userQuery}
          Current Skills: ${userSkills?.join(', ') || 'None'}
          Goals: ${userGoals || 'Not specified'}
          
          Provide:
          1. Recommended skills to learn (3-5)
          2. Learning path (micro-skills breakdown)
          3. Earning opportunities
          4. Estimated timeline
          
          Format as JSON.`
        }
      ],
      temperature: 0.7
    });

    return JSON.parse(message.choices[0].message.content);
  } catch (error) {
    console.error('AI Recommendation Error:', error);
    throw error;
  }
};

// AI Skill Gap Navigator
const analyzeSkillGap = async (currentSkills, targetIncome, timeline) => {
  try {
    const message = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are a professional skill gap analyzer. Help users understand the gap between their current skills and desired income goals.`
        },
        {
          role: 'user',
          content: `Current Skills: ${currentSkills?.join(', ') || 'None'}
          Target Monthly Income: ₹${targetIncome}
          Timeline: ${timeline} months
          
          Provide:
          1. Skill gaps (what's missing)
          2. Priority learning order
          3. Time required for each skill
          4. Estimated earning increase
          5. Rental/Service opportunities
          
          Format as JSON.`
        }
      ],
      temperature: 0.7
    });

    return JSON.parse(message.choices[0].message.content);
  } catch (error) {
    console.error('Gap Analysis Error:', error);
    throw error;
  }
};

// AI Chat Support
const getChatbotResponse = async (userMessage, conversationHistory = []) => {
  try {
    const messages = [
      {
        role: 'system',
        content: `You are a helpful assistant for the Skill Economy Platform. Help users with:
        - Skill discovery
        - Learning path guidance
        - Session clarification
        - Technical questions
        - Career advice
        Be friendly, concise, and supportive.`
      },
      ...conversationHistory,
      {
        role: 'user',
        content: userMessage
      }
    ];

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: messages,
      temperature: 0.7,
      max_tokens: 500
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('Chatbot Error:', error);
    throw error;
  }
};

// AI Outcome Validation
const validateOutcome = async (skillName, outcomeDescription, outcomeProof) => {
  try {
    const message = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are an expert validator. Assess if the provided outcome proves skill mastery. Be objective and fair.`
        },
        {
          role: 'user',
          content: `Skill: ${skillName}
          Outcome Description: ${outcomeDescription}
          Proof: ${outcomeProof}
          
          Validate: Is this proof sufficient for skill mastery?
          Response Format: {"validated": true/false, "confidence": 0-100, "reason": "..."}`
        }
      ],
      temperature: 0.5
    });

    return JSON.parse(message.choices[0].message.content);
  } catch (error) {
    console.error('Validation Error:', error);
    throw error;
  }
};

// AI Skill Matching
const matchSkillProvider = async (skillRequired, skillLevel, userLocation) => {
  try {
    const message = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are a skill matching algorithm. Recommend best providers based on skill fit, reliability, and location. Return JSON with top 3 providers (mock data).`
        },
        {
          role: 'user',
          content: `Required Skill: ${skillRequired}
          Skill Level: ${skillLevel}
          User Location: ${userLocation}
          
          Provide recommendations in JSON format.`
        }
      ],
      temperature: 0.6
    });

    return JSON.parse(message.choices[0].message.content);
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

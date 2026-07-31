// utils/aiService.js
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function generateSummary(content) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });
    
    const prompt = `Summarize de notes ki or point wise but limited he dena v short m dena:\n\n${content}`;
    const result = await model.generateContent(prompt);
    const response = result.response;
    return response.text();
  } catch (err) {
    console.log('AI Error:', err.message);
    return 'Summary not available';
  }
}

module.exports = { generateSummary };
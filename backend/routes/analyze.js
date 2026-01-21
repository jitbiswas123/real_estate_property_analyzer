const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const OpenAI = require('openai');
const Property = require('../models/Property');

// Initialize OpenRouter (OpenAI-compatible API) - lazy initialization
let openai = null;

function getOpenAIClient() {
  if (!openai && process.env.OPENROUTER_API_KEY) {
    openai = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: process.env.OPENROUTER_API_KEY,
      defaultHeaders: {
        'HTTP-Referer': process.env.APP_URL || 'http://localhost:5000', // Optional: For analytics
        'X-Title': 'Real Estate Property Analysis' // Optional: For analytics
      }
    });
  }
  return openai;
}

// Validation middleware
const validateAnalysis = [
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('size').isFloat({ min: 1 }).withMessage('Size must be a positive number'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number')
];

// POST /api/analyze - Analyze property with AI
router.post('/', validateAnalysis, async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if OpenRouter API key is configured
    if (!process.env.OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY === 'your_openrouter_api_key_here') {
      return res.status(500).json({
        message: 'OpenRouter API key is not configured',
        error: 'Please set OPENROUTER_API_KEY in your .env file'
      });
    }

    // Initialize OpenAI client with the API key
    const client = getOpenAIClient();
    if (!client) {
      return res.status(500).json({
        message: 'Failed to initialize OpenRouter client',
        error: 'Please check your OPENROUTER_API_KEY in the .env file'
      });
    }

    const { location, size, price } = req.body;

    // Get market context from existing properties
    const allProperties = await Property.find();
    let marketContext = '';
    if (allProperties.length > 0) {
      const avgPrice = allProperties.reduce((sum, p) => sum + p.price, 0) / allProperties.length;
      const avgSize = allProperties.reduce((sum, p) => sum + p.size, 0) / allProperties.length;
      marketContext = `Market context: ${allProperties.length} properties in database. Average price: $${avgPrice.toFixed(2)}, Average size: ${avgSize.toFixed(0)} sq ft.`;
    }

    // Construct AI prompt
    const prompt = `You are an expert real estate market analyst. Analyze the following property listing and provide a detailed assessment.

Property Details:
- Location: ${location}
- Size: ${size} sq ft
- Listed Price: $${price}

${marketContext}

Please provide your analysis in the following JSON format (respond ONLY with valid JSON, no additional text):
{
  "estimatedMarketValue": <numeric_value>,
  "pricingStatus": "<Overpriced|Underpriced|Fair>",
  "recommendedPrice": <numeric_value>,
  "explanation": "<brief reasoning in 2-3 sentences>"
}

Consider factors such as:
- Location desirability and market trends
- Price per square foot compared to market norms
- Property size relative to typical listings
- Overall market conditions

Ensure the estimatedMarketValue and recommendedPrice are realistic numbers based on the location, size, and current market conditions.

IMPORTANT: Respond with ONLY the JSON object, no markdown formatting, no code blocks, no additional text.`;

    // Get the model from environment or use default (you can change this)
    // Common OpenRouter models: openai/gpt-3.5-turbo, google/gemini-flash-1.5-8b, anthropic/claude-3-haiku, etc.
    // Check https://openrouter.ai/models for the complete list of available models
    const model = process.env.OPENROUTER_MODEL || 'openai/gpt-3.5-turbo';

    // Call OpenRouter API (OpenAI-compatible)
    const completion = await client.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'system',
          content: 'You are a professional real estate market analyst. Always respond with valid JSON only, no additional commentary.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    // Parse OpenRouter response
    let analysis;
    try {
      const responseContent = completion.choices[0].message.content.trim();
      // Remove any markdown code blocks if present
      let jsonContent = responseContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      
      // Remove any leading/trailing text if JSON is embedded
      const jsonMatch = jsonContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jsonContent = jsonMatch[0];
      }
      
      analysis = JSON.parse(jsonContent);
    } catch (parseError) {
      console.error('Error parsing OpenRouter response:', parseError);
      console.error('Raw response:', completion.choices[0].message.content);
      throw new Error('Failed to parse AI analysis response. The AI may not have returned valid JSON.');
    }

    // Validate analysis structure
    if (!analysis.estimatedMarketValue || !analysis.pricingStatus || !analysis.recommendedPrice || !analysis.explanation) {
      throw new Error('Invalid analysis structure received from AI');
    }

    // Ensure numeric values
    analysis.estimatedMarketValue = parseFloat(analysis.estimatedMarketValue);
    analysis.recommendedPrice = parseFloat(analysis.recommendedPrice);

    // Validate pricing status
    const validStatuses = ['Overpriced', 'Underpriced', 'Fair'];
    if (!validStatuses.includes(analysis.pricingStatus)) {
      analysis.pricingStatus = 'Fair';
    }

    res.json({
      success: true,
      analysis
    });
  } catch (error) {
    console.error('Error in /api/analyze:', error);
    
    // Handle OpenRouter API errors
    if (error instanceof OpenAI.APIError) {
      let errorMessage = error.message;
      let statusCode = 500;

      // Provide more specific error messages based on error type
      if (error.status === 400 && (error.message?.includes('not a valid model ID') || error.message?.includes('invalid model'))) {
        const attemptedModel = process.env.OPENROUTER_MODEL || 'openai/gpt-3.5-turbo';
        errorMessage = `Invalid model ID: "${attemptedModel}". Model names on OpenRouter can change. Please visit https://openrouter.ai/models to see the current list of available models. Common working models include: openai/gpt-3.5-turbo, google/gemini-flash-1.5-8b, anthropic/claude-3-haiku. Update OPENROUTER_MODEL in your .env file with a valid model name.`;
        statusCode = 400;
      } else if (error.status === 401 || error.message?.includes('401') || error.message?.includes('unauthorized')) {
        errorMessage = 'Invalid OpenRouter API key. Please check your API key in the .env file.';
        statusCode = 401;
      } else if (error.status === 429 || error.message?.includes('429') || error.message?.includes('rate limit') || error.message?.includes('quota')) {
        errorMessage = 'OpenRouter API rate limit or quota exceeded. Please try again later or upgrade your plan.';
        statusCode = 429;
      } else if (error.status === 500 || error.status === 503 || error.message?.includes('500') || error.message?.includes('503') || error.message?.includes('unavailable')) {
        errorMessage = 'OpenRouter API service is temporarily unavailable. Please try again later.';
        statusCode = 503;
      } else if (error.message?.includes('insufficient_quota') || error.message?.includes('billing')) {
        errorMessage = 'OpenRouter account has insufficient credits. Please add credits to your account.';
        statusCode = 402;
      }

      return res.status(statusCode).json({
        message: 'OpenRouter API error',
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    // Handle other errors
    if (error.message) {
      return res.status(500).json({
        message: 'Analysis failed',
        error: error.message
      });
    }

    next(error);
  }
});

module.exports = router;

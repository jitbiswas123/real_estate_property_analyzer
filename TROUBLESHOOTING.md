# Troubleshooting Guide - OpenRouter API Errors

## Common OpenRouter API Error Causes and Solutions

### 1. **Missing or Invalid API Key** (Most Common)

**Symptoms:**
- Error message: "OpenRouter API key is not configured" or "Invalid OpenRouter API key"

**Solution:**
1. Check if you have a `.env` file in the `backend` folder
2. If not, copy `env.example` to `.env`:
   ```bash
   # Windows PowerShell:
   Copy-Item env.example .env
   
   # Linux/Mac:
   cp env.example .env
   ```
3. Get your OpenRouter API key from https://openrouter.ai/keys
4. Add it to `backend/.env`:
   ```
   OPENROUTER_API_KEY=sk-or-v1-your-actual-api-key-here
   ```
5. **Restart your backend server** after adding the key

### 2. **API Key Not Loaded**

**Symptoms:**
- Error even after setting the API key

**Solution:**
- Make sure your `.env` file is in the `backend` folder (not in the root)
- Ensure the `.env` file has no extra spaces around the `=` sign
- Restart the Node.js server completely (stop and start again)
- Check the backend console for any dotenv errors

### 3. **Rate Limit Exceeded**

**Symptoms:**
- Error message: "OpenRouter API rate limit or quota exceeded"

**Solution:**
- Check your OpenRouter account usage at https://openrouter.ai/activity
- Wait a few minutes before trying again
- Free tier has rate limits - consider upgrading if you hit limits frequently
- Different models have different rate limits

### 4. **Insufficient Credits**

**Symptoms:**
- Error message about insufficient credits or billing

**Solution:**
- Check your OpenRouter account balance at https://openrouter.ai/credits
- Add credits to your account
- Free models (like `google/gemini-pro`) don't require credits
- Paid models require credits to use

### 5. **Model Not Available**

**Symptoms:**
- Error about model not found or unavailable

**Solution:**
- Check available models at https://openrouter.ai/models
- Verify the model name in your `.env` file matches exactly
- Try using a different model (e.g., `google/gemini-pro`)
- Some models may be temporarily unavailable

### 6. **Network/Connection Issues**

**Symptoms:**
- Timeout errors or connection refused

**Solution:**
- Check your internet connection
- Verify OpenRouter API is accessible: https://status.openrouter.ai/
- Check if firewall/proxy is blocking the connection
- Ensure you can access https://openrouter.ai

### 7. **JSON Parsing Errors**

**Symptoms:**
- Error: "Failed to parse AI analysis response"

**Solution:**
- This means the AI model returned text that isn't valid JSON
- Check the backend console logs for the raw response
- The prompt has been updated to request JSON-only responses
- If issue persists, try using a different model (e.g., `openai/gpt-3.5-turbo`)

### 8. **Model Configuration Issues**

**Symptoms:**
- Errors about model permissions or access

**Solution:**
- Some models require special permissions or credits
- Free models: `google/gemini-pro` should work without credits
- Check model requirements at https://openrouter.ai/models
- Try switching to a free model if you're having issues

## Quick Diagnostic Steps

1. **Check Backend Console Logs**
   - Look at the terminal where you ran `npm start` in the backend folder
   - Check for any error messages there
   - Look for "Raw response:" logs to see what the AI returned

2. **Verify Environment Variables**
   - In `backend/.env`, ensure:
     ```
     OPENROUTER_API_KEY=sk-or-v1-your-key-here
     OPENROUTER_MODEL=google/gemini-pro
     ```
   - No quotes around the values
   - No spaces around the `=` sign

3. **Test Backend Health**
   - Visit: http://localhost:5000/health
   - Should return: `{"status":"OK","message":"Server is running"}`

4. **Check Server Console**
   - When you click "Analyze Property", check the backend terminal
   - Look for detailed error messages and raw responses

5. **Verify API Key Works**
   - Test your API key at https://openrouter.ai/keys
   - Make sure the key is active
   - Check your account has credits (for paid models) or use free models

## Getting an OpenRouter API Key

1. Go to https://openrouter.ai/
2. Sign up or sign in
3. Navigate to https://openrouter.ai/keys
4. Click "Create Key"
5. Copy the generated key (starts with `sk-or-v1-`)
6. Add it to your `backend/.env` file

## Available Models

OpenRouter supports many AI models. Here are some popular free options:

- `google/gemini-pro` - Google Gemini Pro (default)
- `google/gemini-1.5-flash` - Fast and free
- `meta-llama/llama-3.2-3b-instruct:free` - Meta Llama 3.2 (free)

Paid models (require credits):
- `openai/gpt-4o-mini` - OpenAI GPT-4o Mini
- `openai/gpt-3.5-turbo` - OpenAI GPT-3.5 Turbo
- `anthropic/claude-3-haiku` - Anthropic Claude 3 Haiku
- `google/gemini-pro` - Google Gemini Pro (paid)

See https://openrouter.ai/models for the full list.

## Changing the AI Model

To use a different model, edit `backend/.env`:
```
OPENROUTER_MODEL=openai/gpt-3.5-turbo
```

Restart the backend server after changing the model.

## Still Having Issues?

1. Check the browser console (F12 → Console tab) for frontend errors
2. Check the backend terminal for detailed error logs
3. Verify MongoDB is running (if using local MongoDB)
4. Make sure both frontend (port 3000) and backend (port 5000) are running
5. Try using a free model first: `google/gemini-pro`
6. Check OpenRouter status: https://status.openrouter.ai/
7. Verify your API key format starts with `sk-or-v1-`

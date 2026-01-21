# Real Estate Property Analysis with AI Insights

A production-ready full-stack application that provides AI-powered real estate market analysis. This application uses OpenAI to analyze property listings and provides insights on market value, pricing status, and recommendations, along with comparative market analysis visualization.

## 🏗️ Architecture

### Frontend
- **React.js** - Modern UI framework
- **Recharts** - Data visualization library for comparative market analysis
- **Axios** - HTTP client for API communication
- **Responsive Design** - Mobile-first, modern dashboard UI

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **OpenRouter API** - AI-powered property analysis (supports multiple AI models)

### Project Structure
```
real_estate/
├── backend/
│   ├── models/
│   │   └── Property.js          # MongoDB schema
│   ├── routes/
│   │   ├── properties.js        # Property CRUD endpoints
│   │   └── analyze.js           # AI analysis endpoint
│   ├── server.js                # Express server setup
│   ├── package.json
│   └── env.example              # Environment variables template
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── PropertyForm.js      # Property input form
│   │   │   ├── AnalysisResults.js   # AI insights display
│   │   │   └── ComparativeChart.js  # Recharts visualization
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── .env.example              # Environment variables template (optional)
└── README.md
```

## 🤖 AI Usage Explanation

The OpenRouter API is used exclusively for **text-based market analysis**. It does not generate charts, images, or visualizations. OpenRouter provides access to multiple AI models (OpenAI, Anthropic, Google, etc.) through a unified API.

### AI Analysis Process:
1. **Input**: Property location, size (sq ft), and listed price
2. **Context**: System provides market context from stored property listings (average price, average size)
3. **Analysis**: AI model (default: Google Gemini Pro) acts as a real estate expert and analyzes:
   - Location desirability and market trends
   - Price per square foot compared to market norms
   - Property size relative to typical listings
   - Overall market conditions
4. **Output**: Structured JSON with:
   - `estimatedMarketValue`: AI-calculated market value
   - `pricingStatus`: Overpriced / Underpriced / Fair
   - `recommendedPrice`: Suggested listing price
   - `explanation`: Brief reasoning (2-3 sentences)

### Visualization:
All charts and visualizations are generated client-side using **Recharts**, comparing:
- User-entered listed price
- AI-estimated market value
- Market average (calculated from stored properties)

## 📋 Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB** (local installation or MongoDB Atlas)
- **OpenRouter API Key** (Get one from [OpenRouter](https://openrouter.ai/keys))

## 🚀 Setup Instructions

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment variables template
# On Windows PowerShell:
Copy-Item env.example .env
# On Linux/Mac:
# cp env.example .env

# Edit .env file with your configuration
# Required variables:
# - PORT (default: 5000)
# - MONGODB_URI (e.g., mongodb://localhost:27017/real_estate)
# - OPENROUTER_API_KEY (your OpenRouter API key)
# - OPENROUTER_MODEL (optional, defaults to google/gemini-pro)
# - NODE_ENV (development/production)
```

**Example .env:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/real_estate
OPENROUTER_API_KEY=sk-or-v1-your-openrouter-api-key-here
OPENROUTER_MODEL=openai/gpt-3.5-turbo
NODE_ENV=development
```

**Note:** You can change `OPENROUTER_MODEL` to use different AI models. Popular options:
- `openai/gpt-3.5-turbo` (default, reliable and widely available)
- `google/gemini-flash-1.5-8b` (fast, free tier)
- `anthropic/claude-3-haiku` (requires credits)
- **Important:** Model names on OpenRouter can change. Always check [OpenRouter Models](https://openrouter.ai/models) for the current list of available models and their exact names.

### 2. Start MongoDB

Make sure MongoDB is running on your system:

```bash
# If using local MongoDB
mongod

# Or if MongoDB is installed as a service, it should be running automatically
```

### 3. Start Backend Server

```bash
# In the backend directory
npm start

# Or for development with auto-reload
npm run dev
```

The backend server will run on `http://localhost:5000`

### 4. Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# Copy environment variables template (optional)
cp .env.example .env

# Edit .env if needed (defaults to http://localhost:5000)
REACT_APP_API_URL=http://localhost:5000
```

### 5. Start Frontend Development Server

```bash
# In the frontend directory
npm start
```

The frontend will open automatically at `http://localhost:3000`

## 📡 API Endpoints

### POST `/api/properties`
Save a new property to the database.

**Request Body:**
```json
{
  "location": "New York, NY",
  "size": 1500,
  "price": 350000
}
```

**Response:**
```json
{
  "message": "Property saved successfully",
  "property": {
    "_id": "...",
    "location": "New York, NY",
    "size": 1500,
    "price": 350000,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### GET `/api/properties`
Fetch all stored properties with market average.

**Response:**
```json
{
  "properties": [
    {
      "_id": "...",
      "location": "New York, NY",
      "size": 1500,
      "price": 350000,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "marketAverage": 350000
}
```

### POST `/api/analyze`
Get AI-powered property analysis.

**Request Body:**
```json
{
  "location": "New York, NY",
  "size": 1500,
  "price": 350000
}
```

**Response:**
```json
{
  "success": true,
  "analysis": {
    "estimatedMarketValue": 340000,
    "pricingStatus": "Fair",
    "recommendedPrice": 340000,
    "explanation": "Based on the location and size, the property is priced fairly..."
  }
}
```

### GET `/health`
Health check endpoint.

**Response:**
```json
{
  "status": "OK",
  "message": "Server is running"
}
```

## 🎨 Features

### Dashboard Features:
- ✅ Clean, modern UI with gradient backgrounds
- ✅ Responsive design (mobile-friendly)
- ✅ Property input form with validation
- ✅ Real-time AI analysis
- ✅ Visual comparative market analysis chart
- ✅ Error handling and loading states

### Backend Features:
- ✅ RESTful API design
- ✅ Input validation using express-validator
- ✅ Centralized error handling
- ✅ MongoDB integration with Mongoose
- ✅ OpenAI API integration with structured responses
- ✅ Market average calculation

## 🔧 Production Deployment

### Environment Variables

Make sure to set production environment variables:
- `NODE_ENV=production`
- Secure MongoDB connection string
- Valid OpenAI API key

### Build Frontend

```bash
cd frontend
npm run build
```

The `build` folder will contain the production-ready React app.

### Deploy Considerations:
1. Use a process manager (PM2, Forever) for Node.js
2. Set up reverse proxy (Nginx) if needed
3. Use MongoDB Atlas for cloud database
4. Enable CORS for your production domain
5. Set up proper error logging
6. Use environment variables securely (never commit .env)

## 🧪 Testing the Application

1. **Start the backend server** (port 5000)
2. **Start the frontend** (port 3000)
3. **Enter property details:**
   - Location: e.g., "San Francisco, CA"
   - Size: e.g., 2000
   - Price: e.g., 800000
4. **Click "Analyze Property"**
5. **View results:**
   - AI analysis with estimated value and status
   - Comparative chart showing listed price vs. AI estimate vs. market average

## 📝 Error Handling

The application includes comprehensive error handling:
- Input validation errors
- MongoDB connection errors
- OpenRouter API errors
- Network errors
- User-friendly error messages displayed in the UI

## 🛠️ Technology Stack Details

- **React 18.2.0** - Latest React features
- **Express 4.18.2** - Mature web framework
- **Mongoose 8.0.3** - MongoDB object modeling
- **OpenAI SDK 4.20.1** - OpenRouter-compatible API client
- **Recharts 2.10.3** - Composable charting library
- **Axios 1.6.2** - Promise-based HTTP client

## 📄 License

ISC

## 👤 Author

Built as a production-ready full-stack application with AI integration.

---

**Note**: Make sure to keep your OpenRouter API key secure and never commit it to version control. The application uses environment variables for all sensitive configuration.


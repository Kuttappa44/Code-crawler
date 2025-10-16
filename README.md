# Code Crawler

AI-powered code analysis and generation platform that provides comprehensive documentation, architecture diagrams, and intelligent code assistance.

## Features

- **Code Documentation Generator**: Upload GitHub repositories and get comprehensive technical documentation
- **Architecture Diagram Generation**: Automatic Mermaid diagram generation with visual architecture representation
- **AI Chatbot**: Interactive chat interface for code-related questions
- **Code Generation**: AI-powered code generation based on natural language descriptions
- **Code Modifier**: Intelligent code modification and improvement suggestions

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- OpenAI API key
- OpenRouter API key (optional)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Kuttappa44/Code-crawler.git
   cd Code-crawler
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd client
   npm install
   cd ..
   ```

3. **Configure environment variables**
   - Copy `config.env` and update with your API keys:
   ```bash
   cp config.env.example config.env
   ```
   - Edit `config.env` and add your API keys:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   PORT=5001
   NODE_ENV=development
   ```

4. **Start the application**
   ```bash
   # Start backend server
   node enhanced-large-repo-server.js
   
   # In a new terminal, start frontend
   cd client
   npm start
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5001

## Usage

1. **Upload Repository**: Go to the Repositories page and paste a GitHub repository URL
2. **Generate Documentation**: The system will automatically analyze the code and generate comprehensive documentation
3. **Download Results**: Download both the documentation (Markdown) and architecture diagram (PNG)
4. **Use AI Features**: Access the chatbot, code generator, and code modifier from the navigation

## Project Structure

```
Code-crawler/
├── enhanced-large-repo-server.js    # Main backend server
├── client/                           # React frontend
│   ├── src/
│   │   ├── components/              # Reusable components
│   │   ├── pages/                   # Main application pages
│   │   └── App.js                   # Main app component
│   └── public/                      # Static assets
├── routes/                          # API route handlers
├── services/                        # Business logic services
├── uploads/                         # Temporary repository storage
├── config.env                      # Environment configuration
└── README.md                       # This file
```

## API Endpoints

- `POST /api/repos/upload` - Upload and analyze repository
- `GET /api/repos` - List all repositories
- `GET /api/repos/{id}/download` - Download documentation
- `GET /api/repos/{id}/download-diagram` - Download architecture diagram
- `POST /api/chat` - Chat with AI
- `POST /api/generate` - Generate code
- `POST /api/modify` - Modify code

## Technologies Used

- **Backend**: Node.js, Express
- **Frontend**: React, Material-UI
- **AI Services**: OpenAI GPT-4, OpenRouter
- **Diagram Generation**: Mermaid, Puppeteer
- **Version Control**: Git integration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is open source and available under the MIT License.
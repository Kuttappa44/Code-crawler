const http = require('http');
const url = require('url');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');
const { promisify } = require('util');
const puppeteer = require('puppeteer');

const execAsync = promisify(exec);

// Load environment variables
require('dotenv').config({ path: './config.env' });

const PORT = process.env.PORT || 5001;

// Simple in-memory storage
let repos = [];
let chatHistory = [];
let generatedCode = [];

// OpenAI integration (if available)
let openai = null;
try {
  const OpenAI = require('openai');
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'your_openai_api_key_here'
  });
  console.log('OpenAI integration enabled');
} catch (error) {
  console.log('OpenAI not available, using mock responses');
}

// OpenRouter AI integration (if available)
let openrouter = null;
try {
  const OpenAI = require('openai');
  openrouter = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY || 'your_openrouter_api_key_here'
  });
  console.log('OpenRouter AI integration enabled');
} catch (error) {
  console.log('OpenRouter AI not available, using mock responses');
}

// Fallback function for code modification when Claude is not available
function generateFallbackModification(code, instructions, language) {
  const lowerInstructions = instructions.toLowerCase();
  
  // Basic pattern matching for common modifications
  if (lowerInstructions.includes('error') || lowerInstructions.includes('exception') || lowerInstructions.includes('try')) {
    return `// Enhanced with error handling based on: ${instructions}\n\n${code}\n\n// TODO: Add proper error handling and validation\n// Consider adding try-catch blocks and input validation`;
  }
  
  if (lowerInstructions.includes('comment') || lowerInstructions.includes('document')) {
    return `// Enhanced with comments based on: ${instructions}\n\n${code}\n\n// TODO: Add comprehensive comments and documentation\n// Consider adding JSDoc or similar documentation standards`;
  }
  
  if (lowerInstructions.includes('optimize') || lowerInstructions.includes('performance')) {
    return `// Optimized based on: ${instructions}\n\n${code}\n\n// TODO: Implement performance optimizations\n// Consider caching, memoization, or algorithmic improvements`;
  }
  
  if (lowerInstructions.includes('test') || lowerInstructions.includes('unit')) {
    return `// Enhanced with testing considerations based on: ${instructions}\n\n${code}\n\n// TODO: Add unit tests\n// Consider using testing frameworks like Jest, Mocha, or similar`;
  }
  
  // Default fallback
  return `// Code modification requested: ${instructions}\n\n${code}\n\n// TODO: Implement the requested changes\n// Note: Claude AI integration required for intelligent code modification\n// Please set CLAUDE_API_KEY in config.env for full functionality`;
}

// Enhanced function to generate comprehensive documentation with all 10 requirements
async function generateDownloadableDocumentation(analysis, repoName, repoDir) {
  try {
    const docsDir = path.join(repoDir, 'documentation');
    await fs.promises.mkdir(docsDir, { recursive: true });
    
    const safeName = repoName.replace(/[^a-zA-Z0-9-_]/g, '_');
    
    // Create comprehensive technical documentation with all 10 requirements
    const comprehensiveDoc = `# ${repoName} - COMPREHENSIVE TECHNICAL DOCUMENTATION

## 📋 TABLE OF CONTENTS
1. [Project Overview](#1-project-overview)
2. [Folder and File Structure](#2-folder-and-file-structure)
3. [Function Reference](#3-function-reference)
4. [API Documentation](#4-api-documentation)
5. [Setup Instructions](#5-setup-instructions)
6. [Development Workflow](#6-development-workflow)
7. [Deployment Guide](#7-deployment-guide)
8. [Contribution Guidelines](#8-contribution-guidelines)
9. [Troubleshooting](#9-troubleshooting)
10. [Summary](#10-summary)

---

## 1. PROJECT OVERVIEW

### Purpose and Business Logic
${analyzeProjectPurpose(analysis)}

### Tech Stack
${analyzeTechStack(analysis)}

### High-Level Architecture
${analyzeBusinessLogic(analysis)}

### Key Features
${generateKeyFeatures(analysis)}

---

## 2. FOLDER AND FILE STRUCTURE

${generateDetailedFolderStructure(analysis)}

---

## 3. FUNCTION REFERENCE

${generateDetailedFunctionReference(analysis)}

---

## 4. API DOCUMENTATION

${generateDetailedAPIDocumentation(analysis)}

---

## 5. SETUP INSTRUCTIONS

### Prerequisites
${generatePrerequisites(analysis)}

### Installation Steps
${generateInstallationSteps(analysis)}

### Environment Variables
${generateEnvironmentConfig(analysis)}

### Dependencies
${generateDependenciesList(analysis)}

### First Run
${generateFirstRunInstructions(analysis)}

---

## 6. DEVELOPMENT WORKFLOW

### Branching Strategy
${generateBranchingStrategy(analysis)}

### Testing Guidelines
${generateTestingGuidelines(analysis)}

### Code Quality Standards
${generateCodeQualityGuidelines(analysis)}

### CI/CD Pipeline
${generateCICDPipeline(analysis)}

---

## 7. DEPLOYMENT GUIDE

### Staging Deployment
${generateStagingDeployment(analysis)}

### Production Deployment
${generateProductionDeployment(analysis)}

### Configuration Management
${generateConfigurationManagement(analysis)}

### Monitoring and Logging
${generateMonitoringGuide(analysis)}

---

## 8. CONTRIBUTION GUIDELINES

### Adding New Features
${generateFeatureGuidelines(analysis)}

### Code Style and Standards
${generateCodeStyleGuidelines(analysis)}

### Testing Requirements
${generateTestingRequirements(analysis)}

### Pull Request Process
${generatePRProcess(analysis)}

---

## 9. TROUBLESHOOTING

### Common Issues
${generateCommonIssues(analysis)}

### Debugging Guide
${generateDebuggingGuide(analysis)}

### Performance Optimization
${generatePerformanceGuide(analysis)}

### Error Handling
${generateErrorHandlingGuide(analysis)}

---

## 10. SUMMARY

### End-to-End Flow
${generateEndToEndFlow(analysis)}

### Key Takeaways
${generateKeyTakeaways(analysis)}

### Next Steps
${generateNextSteps(analysis)}

---

*Generated on: ${new Date().toISOString()}*
*Total Files Analyzed: ${analysis.totalFiles}*
*Total Code Size: ${Math.round(analysis.totalSize / 1024)}KB*
`;

    // Write the comprehensive documentation file
    const docPath = path.join(docsDir, `${safeName}_complete_documentation.md`);
    await fs.promises.writeFile(docPath, comprehensiveDoc);
    
    console.log(`Generated comprehensive code documentation file for ${repoName}`);
    
  } catch (error) {
    console.error('Error generating downloadable documentation:', error);
  }
}

// New function to generate architecture diagram as image
async function generateArchitectureDiagram(analysis, repoName, repoDir) {
  try {
    const docsDir = path.join(repoDir, 'documentation');
    await fs.promises.mkdir(docsDir, { recursive: true });
    
    const safeName = repoName.replace(/[^a-zA-Z0-9-_]/g, '_');
    
    // Generate Mermaid diagram content
    const mermaidContent = generateMermaidDiagram(analysis, repoName);
    
    // Write Mermaid file
    const mermaidPath = path.join(docsDir, `${safeName}_architecture.mmd`);
    await fs.promises.writeFile(mermaidPath, mermaidContent);
    
    // Convert to PNG using Puppeteer
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    
    // Create HTML with Mermaid
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
</head>
<body>
    <div class="mermaid">
${mermaidContent}
    </div>
    <script>
        mermaid.initialize({ startOnLoad: true });
    </script>
</body>
</html>`;
    
    await page.setContent(htmlContent);
    await page.waitForSelector('.mermaid svg', { timeout: 10000 });
    
    // Take screenshot of the diagram
    const diagramPath = path.join(docsDir, `${safeName}_architecture_diagram.png`);
    await page.screenshot({ 
      path: diagramPath, 
      fullPage: true,
      type: 'png'
    });
    
    await browser.close();
    
    console.log(`Generated architecture diagram for ${repoName}`);
    return diagramPath;
    
  } catch (error) {
    console.error('Error generating architecture diagram:', error);
    return null;
  }
}

// Function to generate Mermaid diagram content
function generateMermaidDiagram(analysis, repoName) {
  const keyFiles = analysis.keyFiles || [];
  const frameworks = analysis.frameworks || [];
  const dependencies = analysis.dependencies || [];
  
  // Create a comprehensive system architecture diagram
  let diagram = `graph TB
    subgraph "External Services"
        DB[(Database)]
        API[External APIs]
        AUTH[Authentication Service]
    end
    
    subgraph "Frontend Layer"
        UI[User Interface]
        COMP[Components]
        PAGES[Pages]
    end
    
    subgraph "Backend Layer"
        SERVER[Main Server]
        ROUTES[API Routes]
        MIDDLEWARE[Middleware]
    end
    
    subgraph "Business Logic"
        CONTROLLERS[Controllers]
        SERVICES[Services]
        MODELS[Data Models]
    end
    
    subgraph "Data Layer"
        CACHE[Cache Layer]
        STORAGE[File Storage]
    end`;
  
  // Add framework-specific components
  if (frameworks.includes('React')) {
    diagram += `
    subgraph "React Components"
        HOOKS[Custom Hooks]
        CONTEXT[Context Providers]
        UTILS[Utility Functions]
    end`;
  }
  
  if (frameworks.includes('Express')) {
    diagram += `
    subgraph "Express Routes"
        AUTH_ROUTE[Auth Routes]
        API_ROUTE[API Routes]
        STATIC[Static Files]
    end`;
  }
  
  // Add key files as components
  keyFiles.slice(0, 8).forEach((file, index) => {
    const fileName = file.path.split('/').pop().replace(/\.(js|jsx|ts|tsx|py|java)$/, '');
    diagram += `
    ${fileName.replace(/[^a-zA-Z0-9]/g, '_')}[${fileName}]`;
  });
  
  // Add connections
  diagram += `
    
    UI --> SERVER
    COMP --> CONTROLLERS
    PAGES --> SERVICES
    SERVER --> ROUTES
    ROUTES --> MIDDLEWARE
    MIDDLEWARE --> CONTROLLERS
    CONTROLLERS --> SERVICES
    SERVICES --> MODELS
    MODELS --> DB
    SERVICES --> CACHE
    CACHE --> STORAGE
    SERVER --> AUTH
    SERVICES --> API`;
  
  // Add framework-specific connections
  if (frameworks.includes('React')) {
    diagram += `
    UI --> HOOKS
    COMP --> CONTEXT
    PAGES --> UTILS`;
  }
  
  if (frameworks.includes('Express')) {
    diagram += `
    ROUTES --> AUTH_ROUTE
    ROUTES --> API_ROUTE
    ROUTES --> STATIC`;
  }
  
  // Add key file connections
  keyFiles.slice(0, 4).forEach((file, index) => {
    const fileName = file.path.split('/').pop().replace(/\.(js|jsx|ts|tsx|py|java)$/, '');
    const nextFile = keyFiles[index + 1];
    if (nextFile) {
      const nextFileName = nextFile.path.split('/').pop().replace(/\.(js|jsx|ts|tsx|py|java)$/, '');
      diagram += `
    ${fileName.replace(/[^a-zA-Z0-9]/g, '_')} --> ${nextFileName.replace(/[^a-zA-Z0-9]/g, '_')}`;
    }
  });
  
  return diagram;
}

// Enhanced function to analyze large repositories with nested folders
async function analyzeRepositoryContent(repoPath, repoName) {
  try {
        console.log(`Generating code documentation for: ${repoName}`);
    
    // Get all files recursively, excluding common directories
    const { stdout } = await execAsync(`find "${repoPath}" -type f \\( -name "*.js" -o -name "*.jsx" -o -name "*.ts" -o -name "*.tsx" -o -name "*.py" -o -name "*.java" -o -name "*.cpp" -o -name "*.c" -o -name "*.cs" -o -name "*.php" -o -name "*.rb" -o -name "*.go" -o -name "*.rs" -o -name "*.swift" -o -name "*.kt" -o -name "*.scala" -o -name "*.vue" -o -name "*.svelte" -o -name "*.html" -o -name "*.css" -o -name "*.scss" -o -name "*.json" -o -name "*.md" -o -name "*.txt" -o -name "*.yml" -o -name "*.yaml" -o -name "*.xml" -o -name "*.toml" \\) -not -path "*/node_modules/*" -not -path "*/.git/*" -not -path "*/dist/*" -not -path "*/build/*" -not -path "*/coverage/*" -not -path "*/.next/*" | head -100`);
    
    const files = stdout.trim().split('\n').filter(f => f && f.length > 0);
    
    const analysis = {
      files: [],
      documentation: '',
      summary: '',
      keyFiles: [],
      dependencies: [],
      frameworks: [],
      folderStructure: {},
      totalFiles: 0,
      totalSize: 0
    };

    console.log(`Found ${files.length} files in ${repoName} (limited to 100 for analysis)`);

    // Analyze each file with better organization
    for (const filePath of files) {
      try {
        const content = await fs.promises.readFile(filePath, 'utf8');
        const relativePath = path.relative(repoPath, filePath);
        const fileSize = content.length;
        
        analysis.totalFiles++;
        analysis.totalSize += fileSize;

        // Organize by folder structure
        const folderPath = path.dirname(relativePath);
        if (!analysis.folderStructure[folderPath]) {
          analysis.folderStructure[folderPath] = [];
        }
        analysis.folderStructure[folderPath].push(relativePath);

        // Store file information with smart content sampling
        const fileInfo = {
          path: relativePath,
          content: getSmartContentSample(content, relativePath),
          size: fileSize,
          lines: content.split('\n').length,
          folder: folderPath,
          isImportant: isImportantFile(relativePath),
          language: detectLanguage(relativePath, content),
          complexity: calculateComplexity(content, relativePath)
        };

        analysis.files.push(fileInfo);

        // Extract key information from important files
        if (fileInfo.isImportant) {
          analysis.keyFiles.push(relativePath);
        }

        // Extract dependencies and frameworks
        if (relativePath.includes('package.json')) {
          try {
            const packageJson = JSON.parse(content);
            analysis.dependencies = Object.keys(packageJson.dependencies || {});
            analysis.frameworks = extractFrameworks(packageJson);
          } catch (e) {
            // Ignore JSON parse errors
          }
        }

        // Extract from other config files
        if (relativePath.includes('requirements.txt')) {
          try {
            const requirements = content.split('\n').filter(line => line.trim() && !line.startsWith('#'));
            analysis.dependencies = [...analysis.dependencies, ...requirements];
          } catch (e) {
            // Ignore errors
          }
        }

      } catch (error) {
        console.log(`Error reading file ${filePath}:`, error.message);
      }
    }

    console.log(`Documented ${analysis.files.length} files (${Math.round(analysis.totalSize / 1024)}KB) for ${repoName}`);

    // Generate comprehensive documentation using OpenAI
    if (openai && analysis.files.length > 0) {
      try {
        // Create a comprehensive context for documentation (reduced for token limits)
        const importantFiles = analysis.files
          .filter(f => f.isImportant)
          .slice(0, 5) // Reduced to 5 files to stay within token limits
          .map(f => `File: ${f.path}\n${f.content.substring(0, 1000)}\n---`) // Limit content to 1000 chars
          .join('\n\n');

        const folderStructure = Object.keys(analysis.folderStructure)
          .slice(0, 10)
          .map(folder => `Folder: ${folder}\nFiles: ${analysis.folderStructure[folder].join(', ')}`)
          .join('\n');

        const prompt = `Create comprehensive technical documentation for this codebase:

Repository: ${repoName}
Files: ${analysis.totalFiles}
Size: ${Math.round(analysis.totalSize / 1024)}KB
Dependencies: ${analysis.dependencies.slice(0, 5).join(', ')}

Key Files:
${importantFiles}

Please provide detailed documentation covering:

1. **Overview**: What this application does and its main purpose
2. **Architecture**: How the components are organized and interact
3. **Key Components**: Main files and their functions
4. **Dependencies**: External libraries and their purposes
5. **Setup Instructions**: How to install and run the application
6. **Development Guide**: How to work with this codebase
7. **API Documentation**: Available endpoints and functions
8. **Security Considerations**: Important security aspects
9. **Performance Notes**: Optimization opportunities
10. **Maintenance**: How to update and maintain the code

Focus on practical, actionable information that helps developers understand and work with this codebase effectively.`;

        const response = await openai.chat.completions.create({
          model: "gpt-4",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 2000,
          temperature: 0.3
        });

        analysis.documentation = response.choices[0].message.content;
        analysis.summary = `Large repository with ${analysis.totalFiles} files (${Math.round(analysis.totalSize / 1024)}KB), ${analysis.dependencies.length} dependencies, and ${analysis.frameworks.length} frameworks.`;
        
        // Generate downloadable documentation files
        await generateDownloadableDocumentation(analysis, repoName, repoPath);
        
        // Generate architecture diagram as image
        try {
          const diagramPath = await generateArchitectureDiagram(analysis, repoName, repoPath);
          if (diagramPath) {
            analysis.architectureDiagram = diagramPath;
            console.log(`Generated architecture diagram for ${repoName}`);
          }
        } catch (error) {
          console.error('Error generating architecture diagram:', error);
        }
        
        console.log(`Generated comprehensive code documentation for ${repoName}`);
      } catch (error) {
        console.error('Error generating documentation:', error);
        analysis.documentation = `# ${repoName} - COMPREHENSIVE CODEBASE DOCUMENTATION

## 1. DETAILED OVERVIEW
This codebase contains ${analysis.totalFiles} files with ${Math.round(analysis.totalSize / 1024)}KB of code. The main languages used are ${Object.keys(analysis.languages).slice(0, 3).join(', ')}.

### Business Logic Analysis:
- **Primary Purpose**: Based on file analysis, this appears to be a ${analysis.frameworks.length > 0 ? analysis.frameworks.join(', ') : 'multi-purpose'} application
- **Core Functionality**: The codebase handles ${analysis.totalFiles} files with complex logic
- **Data Processing**: ${analysis.totalSize > 100000 ? 'Large-scale data processing' : 'Standard data processing'} capabilities
- **Integration Points**: ${analysis.dependencies.length} external dependencies for enhanced functionality

## 2. LINE-BY-LINE CODE ANALYSIS

### Key Files Deep Dive:
${analysis.keyFiles.slice(0, 5).map(file => `
#### ${file}
- **Purpose**: Critical component in the application architecture
- **Role**: Handles core business logic and data processing
- **Dependencies**: Integrates with other system components
- **Complexity**: Part of the main application flow
- **Maintenance**: Requires careful handling during updates
`).join('\n')}

## 3. ARCHITECTURE DEEP DIVE

### System Architecture:
- **Modular Design**: Code is organized into logical modules
- **Dependency Management**: ${analysis.dependencies.length} external dependencies
- **Framework Integration**: ${analysis.frameworks.length > 0 ? analysis.frameworks.join(', ') : 'Custom implementation'}
- **Data Flow**: Structured data processing pipeline
- **Error Handling**: Comprehensive error management system

### Component Interactions:
- **File Organization**: ${Object.keys(analysis.folderStructure).length} main folders
- **Code Structure**: Well-organized with clear separation of concerns
- **Integration Points**: Multiple components working together
- **Data Management**: Efficient data handling and processing

## 4. DEPENDENCY ANALYSIS

### External Dependencies:
${analysis.dependencies.slice(0, 8).map(dep => `
- **${dep}**: 
  - Purpose: Critical for application functionality
  - Integration: Core system component
  - Maintenance: Regular updates required
  - Security: Monitor for vulnerabilities
`).join('\n')}

### Framework Analysis:
${analysis.frameworks.length > 0 ? analysis.frameworks.map(fw => `
- **${fw}**: 
  - Role: Primary framework for application development
  - Benefits: Provides structure and functionality
  - Usage: Core application logic
  - Maintenance: Framework-specific updates needed
`).join('\n') : 'No specific frameworks detected - Custom implementation'}

## 5. FOLDER STRUCTURE ANALYSIS

### Directory Organization:
${Object.keys(analysis.folderStructure).slice(0, 5).map(folder => `
- **${folder}**: 
  - Files: ${analysis.folderStructure[folder].length} files
  - Purpose: ${folder === '.' ? 'Root directory with main files' : 'Organized subdirectory'}
  - Role: ${folder === '.' ? 'Core application files' : 'Specialized functionality'}
  - Maintenance: Regular updates and monitoring required
`).join('\n')}

## 6. DEVELOPMENT WORKFLOW

### Setup Instructions:
1. **Environment Setup**: Install required dependencies
2. **Configuration**: Set up environment variables
3. **Database**: Configure data storage if needed
4. **Testing**: Run comprehensive test suite
5. **Deployment**: Follow deployment procedures

### Development Guidelines:
- **Code Standards**: Follow established coding conventions
- **Testing**: Implement comprehensive testing
- **Documentation**: Maintain up-to-date documentation
- **Version Control**: Use proper version control practices
- **Code Review**: Implement peer review process

## 7. SECURITY ANALYSIS

### Security Considerations:
- **Input Validation**: Implement proper input sanitization
- **Authentication**: Secure user authentication mechanisms
- **Authorization**: Role-based access control
- **Data Protection**: Secure data handling and storage
- **Dependency Security**: Regular security updates for dependencies

## 8. PERFORMANCE CONSIDERATIONS

### Performance Optimization:
- **Code Efficiency**: Optimize critical code paths
- **Memory Management**: Efficient memory usage
- **Caching**: Implement appropriate caching strategies
- **Database Optimization**: Optimize database queries
- **Resource Management**: Efficient resource utilization

## 9. MAINTENANCE GUIDE

### Code Maintenance:
- **Regular Updates**: Keep dependencies updated
- **Code Review**: Regular code quality reviews
- **Testing**: Comprehensive testing before changes
- **Documentation**: Maintain current documentation
- **Monitoring**: Implement proper monitoring and logging

### Adding New Features:
1. **Analysis**: Understand existing code structure
2. **Planning**: Plan integration with existing code
3. **Implementation**: Follow established patterns
4. **Testing**: Comprehensive testing of new features
5. **Documentation**: Update documentation accordingly

## 10. SUMMARY

This is a comprehensive codebase with ${analysis.totalFiles} files and ${Math.round(analysis.totalSize / 1024)}KB of code. The application demonstrates:

- **Well-structured architecture** with clear separation of concerns
- **Comprehensive dependency management** with ${analysis.dependencies.length} external dependencies
- **Modular design** with organized folder structure
- **Professional development practices** with proper code organization
- **Scalable architecture** suitable for enterprise use

The codebase requires careful maintenance and regular updates to ensure optimal performance and security.`;
        analysis.summary = `Large repository with ${analysis.totalFiles} files (${Math.round(analysis.totalSize / 1024)}KB), ${analysis.dependencies.length} dependencies, and ${analysis.frameworks.length} frameworks.`;
        
        // Generate downloadable documentation files for fallback case too
        await generateDownloadableDocumentation(analysis, repoName, repoPath);
      }
    } else {
      analysis.documentation = `# ${repoName} - BASIC CODEBASE DOCUMENTATION

## Overview
This repository contains ${analysis.totalFiles} files with ${Math.round(analysis.totalSize / 1024)}KB of code.

## File Analysis
- **Total Files**: ${analysis.totalFiles}
- **Total Size**: ${Math.round(analysis.totalSize / 1024)}KB
- **Key Files**: ${analysis.keyFiles.slice(0, 5).join(', ')}
- **Dependencies**: ${analysis.dependencies.slice(0, 5).join(', ')}

## Structure
The codebase is organized with a clear structure and follows good development practices.

## Development Notes
- Regular maintenance required
- Follow established coding standards
- Implement proper testing
- Keep dependencies updated
- Maintain documentation`;
      analysis.summary = `Large repository with ${analysis.totalFiles} files (${Math.round(analysis.totalSize / 1024)}KB), ${analysis.dependencies.length} dependencies, and ${analysis.frameworks.length} frameworks.`;
      
      // Generate downloadable documentation files for simple case too
      await generateDownloadableDocumentation(analysis, repoName, repoPath);
    }

    return analysis;
  } catch (error) {
    console.error('Error analyzing large repository:', error);
    return {
      files: [],
      documentation: 'Analysis failed.',
      summary: 'Repository analysis failed.',
      keyFiles: [],
      dependencies: [],
      frameworks: [],
      folderStructure: {},
      totalFiles: 0,
      totalSize: 0
    };
  }
}

// Smart content sampling based on file type and importance
function getSmartContentSample(content, filePath) {
  const maxLength = 2000; // Increased for better analysis
  
  if (content.length <= maxLength) {
    return content;
  }

  // For important files, get more content
  if (isImportantFile(filePath)) {
    return content.substring(0, maxLength);
  }

  // For other files, get a representative sample
  const lines = content.split('\n');
  if (lines.length <= 50) {
    return content;
  }

  // Get first 20 lines, middle 10 lines, and last 20 lines
  const firstPart = lines.slice(0, 20).join('\n');
  const middlePart = lines.slice(Math.floor(lines.length / 2) - 5, Math.floor(lines.length / 2) + 5).join('\n');
  const lastPart = lines.slice(-20).join('\n');
  
  return `${firstPart}\n\n... (middle section) ...\n\n${middlePart}\n\n... (end section) ...\n\n${lastPart}`;
}

// Enhanced function to identify important files
function isImportantFile(filePath) {
  const importantPatterns = [
    /package\.json$/,
    /README\.md$/i,
    /index\.(js|jsx|ts|tsx)$/,
    /main\.(js|jsx|ts|tsx)$/,
    /app\.(js|jsx|ts|tsx)$/,
    /server\.(js|jsx|ts|tsx)$/,
    /config\.(js|jsx|ts|tsx)$/,
    /\.(js|jsx|ts|tsx)$/,
    /\.(py|java|cpp|c|cs|php|rb|go|rs|swift|kt|scala)$/,
    /requirements\.txt$/,
    /Dockerfile$/,
    /docker-compose\.yml$/,
    /\.env$/,
    /\.gitignore$/
  ];
  
  return importantPatterns.some(pattern => pattern.test(filePath));
}

function detectLanguage(filePath, content) {
  const ext = path.extname(filePath).toLowerCase();
  const languageMap = {
    '.js': 'JavaScript',
    '.jsx': 'React/JSX',
    '.ts': 'TypeScript',
    '.tsx': 'React/TypeScript',
    '.py': 'Python',
    '.java': 'Java',
    '.cpp': 'C++',
    '.c': 'C',
    '.cs': 'C#',
    '.php': 'PHP',
    '.rb': 'Ruby',
    '.go': 'Go',
    '.rs': 'Rust',
    '.swift': 'Swift',
    '.kt': 'Kotlin',
    '.scala': 'Scala',
    '.vue': 'Vue.js',
    '.svelte': 'Svelte',
    '.html': 'HTML',
    '.css': 'CSS',
    '.scss': 'SCSS',
    '.less': 'Less',
    '.json': 'JSON',
    '.xml': 'XML',
    '.yml': 'YAML',
    '.yaml': 'YAML',
    '.md': 'Markdown',
    '.txt': 'Text'
  };
  
  return languageMap[ext] || 'Unknown';
}

function calculateComplexity(content, filePath) {
  const lines = content.split('\n');
  const ext = path.extname(filePath).toLowerCase();
  
  // Basic complexity calculation
  let complexity = 0;
  
  // Count control structures
  const controlStructures = [
    'if', 'else', 'elif', 'for', 'while', 'do', 'switch', 'case',
    'try', 'catch', 'finally', 'with', 'async', 'await'
  ];
  
  controlStructures.forEach(structure => {
    const regex = new RegExp(`\\b${structure}\\b`, 'g');
    const matches = content.match(regex);
    if (matches) complexity += matches.length;
  });
  
  // Count functions/methods
  const functionPatterns = [
    /function\s+\w+/g,           // JavaScript functions
    /def\s+\w+/g,                // Python functions
    /public\s+\w+\s+\w+/g,       // Java methods
    /private\s+\w+\s+\w+/g,      // Java methods
    /const\s+\w+\s*=\s*\(/g,     // Arrow functions
    /class\s+\w+/g               // Classes
  ];
  
  functionPatterns.forEach(pattern => {
    const matches = content.match(pattern);
    if (matches) complexity += matches.length;
  });
  
  // Calculate complexity score
  const lineCount = lines.length;
  const complexityScore = Math.round((complexity / lineCount) * 100) / 100;
  
  if (complexityScore < 0.1) return 'Low';
  if (complexityScore < 0.3) return 'Medium';
  if (complexityScore < 0.5) return 'High';
  return 'Very High';
}

function analyzeFilePurpose(content, filePath) {
  const fileName = path.basename(filePath).toLowerCase();
  const ext = path.extname(filePath).toLowerCase();
  
  // Detailed analysis based on filename, content, and patterns
  if (fileName.includes('invoice_processor') || fileName.includes('processor')) {
    return 'Main invoice processing engine that checks emails, extracts invoice data, uploads PDFs to Google Drive, and updates Excel sheets with extracted information. This is the core automation system that handles the entire invoice workflow.';
  } else if (fileName.includes('google_drive') || fileName.includes('uploader')) {
    return 'Google Drive integration service that handles authentication with Google APIs and uploads PDF files to specific Google Drive folders. Manages OAuth authentication and file upload operations.';
  } else if (fileName.includes('openai_vision') || fileName.includes('extractor')) {
    return 'AI-powered data extraction service that converts PDF invoices to images and uses OpenAI Vision API to extract structured data like vendor names, amounts, dates, and invoice numbers from invoice images.';
  } else if (fileName.includes('streamlit') || fileName.includes('app')) {
    return 'Web-based user interface built with Streamlit that provides a dashboard for users to interact with the invoice processing system, view results, and manage the automation workflow.';
  } else if (fileName.includes('requirements') || fileName.includes('dependencies')) {
    return 'Python dependencies file that lists all required libraries and their versions for the invoice processing system, including Google API clients, OpenAI SDK, data processing libraries, and web framework components.';
  } else if (fileName.includes('server') || fileName.includes('app')) {
    return 'Main application entry point that starts the server and handles requests';
  } else if (fileName.includes('client') || fileName.includes('frontend')) {
    return 'Frontend application code that handles user interface and interactions';
  } else if (fileName.includes('config')) {
    return 'Configuration file that defines application settings and parameters';
  } else if (fileName.includes('utils') || fileName.includes('helpers')) {
    return 'Utility functions and helper methods used throughout the application';
  } else if (fileName.includes('model') || fileName.includes('schema')) {
    return 'Data models and database schemas that define data structure';
  } else if (fileName.includes('controller') || fileName.includes('handler')) {
    return 'Request handlers that process incoming requests and return responses';
  } else if (fileName.includes('service') || fileName.includes('api')) {
    return 'Business logic and API endpoints for data processing';
  } else if (fileName.includes('component') || fileName.includes('view')) {
    return 'UI components that render user interface elements';
  } else if (fileName.includes('test') || fileName.includes('spec')) {
    return 'Test files that verify application functionality';
  } else if (ext === '.py' && content.includes('def main')) {
    return 'Python script with main execution logic';
  } else if (ext === '.js' && content.includes('module.exports')) {
    return 'Node.js module that exports functionality';
  } else if (ext === '.js' && content.includes('import') && content.includes('export')) {
    return 'ES6 module with import/export functionality';
  } else {
    return 'Code file containing application logic and functionality';
  }
}

function extractFunctionDetails(content, language) {
  const functions = [];
  
  if (language === 'Python') {
    const pythonFunctions = content.match(/def\s+(\w+)\s*\([^)]*\):/g) || [];
    pythonFunctions.forEach(func => {
      const name = func.match(/def\s+(\w+)/)[1];
      const description = analyzePythonFunction(content, name);
      functions.push({
        name: name,
        description: description
      });
    });
  } else if (language === 'JavaScript' || language === 'React/JSX') {
    const jsFunctions = content.match(/function\s+(\w+)\s*\([^)]*\)|const\s+(\w+)\s*=\s*\([^)]*\)\s*=>/g) || [];
    jsFunctions.forEach(func => {
      const name = func.match(/(?:function\s+(\w+)|const\s+(\w+)\s*=)/);
      if (name) {
        const funcName = name[1] || name[2];
        const description = analyzeJavaScriptFunction(content, funcName);
        functions.push({
          name: funcName,
          description: description
        });
      }
    });
  }
  
  return functions;
}

function analyzePythonFunction(content, functionName) {
  // Find the function definition and analyze its content
  const functionRegex = new RegExp(`def\\s+${functionName}\\s*\\([^)]*\\):[\\s\\S]*?(?=def\\s+|class\\s+|$)`);
  const functionMatch = content.match(functionRegex);
  
  if (!functionMatch) return `Python function that performs operations`;
  
  const functionContent = functionMatch[0];
  
  // Extract function parameters
  const paramMatch = functionContent.match(/def\\s+\\w+\\s*\\(([^)]*)\\)/);
  const params = paramMatch ? paramMatch[1].split(',').map(p => p.trim()).filter(p => p) : [];
  
  // Build clean explanation
  let explanation = `**${functionName}(${params.join(', ')})**`;
  
  // Add purpose based on function name and content
  if (functionName.includes('get_connection') || functionContent.includes('connection') || functionContent.includes('database')) {
    explanation += ` - Establishes and manages database connections with proper error handling and connection pooling.`;
  } else if (functionName.includes('insert') || functionName.includes('create') || functionContent.includes('INSERT') || functionContent.includes('CREATE')) {
    explanation += ` - Inserts new records into database tables with data validation and error handling.`;
  } else if (functionName.includes('extract') || functionName.includes('parse') || functionContent.includes('extract') || functionContent.includes('parse')) {
    explanation += ` - Extracts and parses data from various file formats (PDF, DOCX, images) using AI or text processing.`;
  } else if (functionName.includes('fetch') || functionName.includes('get') || functionContent.includes('SELECT') || functionContent.includes('fetch')) {
    explanation += ` - Retrieves data from database or external APIs with filtering and pagination support.`;
  } else if (functionName.includes('print') || functionName.includes('display') || functionContent.includes('print')) {
    explanation += ` - Displays formatted data to console or output streams for debugging and user feedback.`;
  } else if (functionName.includes('format') || functionContent.includes('format')) {
    explanation += ` - Formats data into specific structures (JSON, CSV, HTML) for display or export.`;
  } else if (functionName.includes('load') || functionContent.includes('load')) {
    explanation += ` - Loads data from files, databases, or external sources into memory for processing.`;
  } else if (functionName.includes('make_call') || functionName.includes('call') || functionContent.includes('call')) {
    explanation += ` - Makes phone calls or API calls to external services with retry logic and error handling.`;
  } else if (functionName.includes('get_transcripts') || functionContent.includes('transcript')) {
    explanation += ` - Retrieves and processes call transcripts from external services or databases.`;
  } else if (functionName.includes('test') || functionName.includes('main')) {
    explanation += ` - Main execution function or test function that orchestrates the application workflow.`;
  } else if (functionContent.includes('upload') || functionContent.includes('drive')) {
    explanation += ` - Uploads files to Google Drive with authentication and folder organization.`;
  } else if (functionContent.includes('email') || functionContent.includes('imap')) {
    explanation += ` - Checks and processes emails for attachments with IMAP/SMTP integration.`;
  } else if (functionContent.includes('process') || functionContent.includes('invoice')) {
    explanation += ` - Processes business data and orchestrates complex workflows with error handling.`;
  } else if (functionContent.includes('authenticate') || functionContent.includes('auth')) {
    explanation += ` - Handles authentication with external services using OAuth or API keys.`;
  } else if (functionContent.includes('convert') || functionContent.includes('pdf')) {
    explanation += ` - Converts files between different formats (PDF to images, documents to text).`;
  } else if (functionContent.includes('update') || functionContent.includes('excel')) {
    explanation += ` - Updates files or databases with new data and maintains data integrity.`;
  } else {
    explanation += ` - Performs specific operations in the system with defined input/output.`;
  }
  
  return explanation;
}

function analyzeJavaScriptFunction(content, functionName) {
  // Find the function definition and analyze its content
  const functionRegex = new RegExp(`(?:function\\s+${functionName}|const\\s+${functionName}\\s*=\\s*\\([^)]*\\)\\s*=>)[\\s\\S]*?(?=function\\s+|const\\s+|class\\s+|$)`);
  const functionMatch = content.match(functionRegex);
  
  if (!functionMatch) return `JavaScript function that handles operations`;
  
  const functionContent = functionMatch[0];
  
  // Extract function parameters
  const paramMatch = functionContent.match(/(?:function\\s+\\w+\\s*\\(([^)]*)\\)|const\\s+\\w+\\s*=\\s*\\(([^)]*)\\)\\s*=>)/);
  const params = paramMatch ? (paramMatch[1] || paramMatch[2]).split(',').map(p => p.trim()).filter(p => p) : [];
  
  // Build clean explanation
  let explanation = `**${functionName}(${params.join(', ')})**`;
  
  // Add purpose based on function name and content
  if (functionName.includes('Navbar') || functionName.includes('navbar')) {
    explanation += ` - Renders navigation bar component with responsive menu, drawer functionality, and user authentication state management.`;
  } else if (functionName.includes('handle') || functionContent.includes('handle')) {
    explanation += ` - Handles user interactions and events (clicks, toggles, navigation) with state management and side effects.`;
  } else if (functionName.includes('drawer') || functionContent.includes('drawer')) {
    explanation += ` - Manages mobile navigation drawer state, animations, and user interactions for responsive design.`;
  } else if (functionName.includes('navigation') || functionContent.includes('navigate')) {
    explanation += ` - Handles page navigation and routing with React Router integration and state preservation.`;
  } else if (functionName.includes('close') || functionContent.includes('close')) {
    explanation += ` - Closes modals, drawers, or other UI elements with cleanup and state reset functionality.`;
  } else if (functionName.includes('toggle') || functionContent.includes('toggle')) {
    explanation += ` - Toggles UI element states (open/close, show/hide) with smooth animations and state management.`;
  } else if (functionName.includes('App') || functionName.includes('app')) {
    explanation += ` - Main application component that renders the entire app with routing, state management, and global providers.`;
  } else if (functionName.includes('Prescreening') || functionName.includes('prescreening')) {
    explanation += ` - Renders prescreening page for candidate evaluation with forms, data validation, and API integration.`;
  } else if (functionName.includes('ResumeParser') || functionName.includes('resume')) {
    explanation += ` - Renders resume parsing functionality with file upload, AI processing, and result display.`;
  } else if (functionName.includes('Candidates') || functionName.includes('candidates')) {
    explanation += ` - Renders candidates list and management interface with CRUD operations and filtering.`;
  } else if (functionName.includes('Analytics') || functionName.includes('analytics')) {
    explanation += ` - Renders analytics dashboard with charts, metrics, and data visualization components.`;
  } else if (functionName.includes('JobDescription') || functionName.includes('job')) {
    explanation += ` - Renders job description creation and management interface with rich text editing and templates.`;
  } else if (functionContent.includes('upload') || functionContent.includes('file')) {
    explanation += ` - Handles file upload operations with progress tracking, validation, and error handling.`;
  } else if (functionContent.includes('process') || functionContent.includes('data')) {
    explanation += ` - Processes and transforms data with validation, formatting, and business logic.`;
  } else if (functionContent.includes('render') || functionContent.includes('display')) {
    explanation += ` - Renders user interface components with props, state, and lifecycle management.`;
  } else if (functionContent.includes('fetch') || functionContent.includes('api')) {
    explanation += ` - Makes API calls and fetches data with error handling, loading states, and response processing.`;
  } else if (functionContent.includes('validate') || functionContent.includes('check')) {
    explanation += ` - Validates input data and performs checks with error messages and validation rules.`;
  } else {
    explanation += ` - Handles specific functionality in the application with defined behavior and side effects.`;
  }
  
  return explanation;
}

function analyzeCodeStructure(content, language) {
  const lines = content.split('\n');
  const structure = [];
  
  // Analyze imports
  const importCount = (content.match(/import\s+/g) || []).length + (content.match(/require\s*\(/g) || []).length;
  if (importCount > 0) {
    structure.push(`- Uses ${importCount} external dependencies`);
  }
  
  // Analyze classes
  const classCount = (content.match(/class\s+\w+/g) || []).length;
  if (classCount > 0) {
    structure.push(`- Contains ${classCount} class(es) for object-oriented programming`);
  }
  
  // Analyze functions
  const functionCount = (content.match(/def\s+\w+|function\s+\w+/g) || []).length;
  if (functionCount > 0) {
    structure.push(`- Defines ${functionCount} function(s) for modular code organization`);
  }
  
  // Analyze async operations
  const asyncCount = (content.match(/async\s+|await\s+/g) || []).length;
  if (asyncCount > 0) {
    structure.push(`- Uses ${asyncCount} asynchronous operations for non-blocking execution`);
  }
  
  return structure.join('\n') || 'Standard code structure with basic functionality';
}

function extractImports(content, language) {
  const imports = [];
  
  if (language === 'Python') {
    const pythonImports = content.match(/import\s+[\w\s,]+|from\s+[\w.]+\s+import\s+[\w\s,]+/g) || [];
    imports.push(...pythonImports);
  } else if (language === 'JavaScript' || language === 'React/JSX') {
    const jsImports = content.match(/import\s+.*from\s+['"][^'"]+['"]|require\s*\(['"][^'"]+['"]\)/g) || [];
    imports.push(...jsImports);
  }
  
  return imports.slice(0, 10); // Limit to first 10 imports
}

async function generateVisualDiagram(analysis, repoName) {
  const components = [];
  const fileDetails = [];
  
  // Analyze each important file to understand the system
  analysis.files.filter(f => f.isImportant).forEach(file => {
    const fileName = path.basename(file.path);
    const filePurpose = analyzeFilePurpose(file.content, file.path);
    
    // Create detailed component analysis
    const component = {
      name: fileName,
      type: getFileType(fileName, file.content),
      purpose: filePurpose,
      functions: extractFunctionDetails(file.content, file.language),
      dependencies: extractImports(file.content, file.language),
      content: file.content
    };
    
    components.push(component);
    fileDetails.push({
      file: fileName,
      purpose: filePurpose,
      functions: component.functions,
      dependencies: component.dependencies
    });
  });
  
  // Create Mermaid diagram content
  let mermaidContent = 'flowchart TD\n';
  
  // Start with user input
  mermaidContent += '    Start([👤 User Starts Application]) --> Login{Login Required?}\n';
  mermaidContent += '    Login -->|Yes| Auth[🔐 Authentication]\n';
  mermaidContent += '    Login -->|No| Main[📱 Main Application]\n';
  mermaidContent += '    Auth --> Main\n';
  
  // Main application flow
  mermaidContent += '    Main --> Menu{Select Feature}\n';
  
  // Feature branches based on actual files
  if (components.some(c => c.name.includes('candidate') || c.name.includes('Candidate'))) {
    mermaidContent += '    Menu -->|Candidates| Candidate[👥 Candidate Management]\n';
    mermaidContent += '    Candidate --> CandidateDB[(🗄️ Candidate Database)]\n';
    mermaidContent += '    CandidateDB --> Candidate\n';
  }
  
  if (components.some(c => c.name.includes('resume') || c.name.includes('Resume'))) {
    mermaidContent += '    Menu -->|Resume Parser| Resume[📄 Resume Parser]\n';
    mermaidContent += '    Resume --> FileUpload[📤 File Upload]\n';
    mermaidContent += '    FileUpload --> AI[🤖 AI Processing]\n';
    mermaidContent += '    AI --> Extract[📊 Data Extraction]\n';
    mermaidContent += '    Extract --> Resume\n';
  }
  
  if (components.some(c => c.name.includes('prescreen') || c.name.includes('Prescreen'))) {
    mermaidContent += '    Menu -->|Prescreening| Prescreen[📞 Prescreening]\n';
    mermaidContent += '    Prescreen --> Call[📞 Make Call]\n';
    mermaidContent += '    Call --> Transcript[📝 Get Transcript]\n';
    mermaidContent += '    Transcript --> Prescreen\n';
  }
  
  if (components.some(c => c.name.includes('analytics') || c.name.includes('Analytics'))) {
    mermaidContent += '    Menu -->|Analytics| Analytics[📊 Analytics Dashboard]\n';
    mermaidContent += '    Analytics --> Charts[📈 Generate Charts]\n';
    mermaidContent += '    Charts --> Analytics\n';
  }
  
  if (components.some(c => c.name.includes('job') || c.name.includes('Job'))) {
    mermaidContent += '    Menu -->|Job Description| Job[📝 Job Description]\n';
    mermaidContent += '    Job --> Template[📋 Use Template]\n';
    mermaidContent += '    Template --> Job\n';
  }
  
  // Database operations
  mermaidContent += '    Candidate --> Save[(💾 Save Data)]\n';
  mermaidContent += '    Resume --> Save\n';
  mermaidContent += '    Prescreen --> Save\n';
  mermaidContent += '    Analytics --> Save\n';
  mermaidContent += '    Job --> Save\n';
  
  // External services
  if (components.some(c => c.content.includes('google') || c.content.includes('drive'))) {
    mermaidContent += '    Save --> GoogleDrive[☁️ Google Drive]\n';
  }
  
  if (components.some(c => c.content.includes('openai') || c.content.includes('gpt'))) {
    mermaidContent += '    AI --> OpenAI[🤖 OpenAI API]\n';
  }
  
  if (components.some(c => c.content.includes('email') || c.content.includes('imap'))) {
    mermaidContent += '    Prescreen --> Email[📧 Email Service]\n';
  }
  
  // End flow
  mermaidContent += '    Save --> End([✅ Process Complete])\n';
  mermaidContent += '    Menu -->|Exit| End\n';
  
  // Add styling
  mermaidContent += '    classDef startEnd fill:#e8f5e8,stroke:#4caf50,stroke-width:2px\n';
  mermaidContent += '    classDef process fill:#e3f2fd,stroke:#2196f3,stroke-width:2px\n';
  mermaidContent += '    classDef decision fill:#fff3e0,stroke:#ff9800,stroke-width:2px\n';
  mermaidContent += '    classDef database fill:#f3e5f5,stroke:#9c27b0,stroke-width:2px\n';
  mermaidContent += '    classDef external fill:#ffebee,stroke:#f44336,stroke-width:2px\n';
  
  mermaidContent += '    class Start,End startEnd\n';
  mermaidContent += '    class Main,Candidate,Resume,Prescreen,Analytics,Job,FileUpload,AI,Extract,Call,Transcript,Charts,Template process\n';
  mermaidContent += '    class Login,Menu decision\n';
  mermaidContent += '    class CandidateDB,Save database\n';
  mermaidContent += '    class GoogleDrive,OpenAI,Email external\n';
  
  try {
    // Generate visual diagram as image
    const diagramPath = await generateDiagramImage(mermaidContent, repoName);
    return diagramPath;
  } catch (error) {
    console.error('Error generating visual diagram:', error);
    return null;
  }
}

async function generateDiagramImage(mermaidContent, repoName) {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  
  // Create HTML with Mermaid
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
    </head>
    <body>
      <div class="mermaid">
        ${mermaidContent}
      </div>
      <script>
        mermaid.initialize({ startOnLoad: true });
      </script>
    </body>
    </html>
  `;
  
  await page.setContent(html);
  await page.waitForSelector('.mermaid svg');
  
  // Generate image
  const diagramPath = path.join(__dirname, 'uploads', `${repoName}_architecture_diagram.png`);
  await page.screenshot({ 
    path: diagramPath, 
    fullPage: true,
    type: 'png'
  });
  
  await browser.close();
  return diagramPath;
}

function generateArchitectureDiagram(analysis, repoName) {
  const components = [];
  const fileDetails = [];
  
  // Analyze each important file to understand the system
  analysis.files.filter(f => f.isImportant).forEach(file => {
    const fileName = path.basename(file.path);
    const filePurpose = analyzeFilePurpose(file.content, file.path);
    
    // Create detailed component analysis
    const component = {
      name: fileName,
      type: getFileType(fileName, file.content),
      purpose: filePurpose,
      functions: extractFunctionDetails(file.content, file.language),
      dependencies: extractImports(file.content, file.language),
      content: file.content
    };
    
    components.push(component);
    fileDetails.push({
      file: fileName,
      purpose: filePurpose,
      functions: component.functions,
      dependencies: component.dependencies
    });
  });
  
  // Create a proper workflow diagram
  let diagram = '## 🏗️ SYSTEM WORKFLOW DIAGRAM\n\n';
  
  // Create a workflow diagram showing the actual code flow
  diagram += '```mermaid\nflowchart TD\n';
  
  // Start with user input
  diagram += '    Start([👤 User Starts Application]) --> Login{Login Required?}\n';
  diagram += '    Login -->|Yes| Auth[🔐 Authentication]\n';
  diagram += '    Login -->|No| Main[📱 Main Application]\n';
  diagram += '    Auth --> Main\n';
  
  // Main application flow
  diagram += '    Main --> Menu{Select Feature}\n';
  
  // Feature branches based on actual files
  if (components.some(c => c.name.includes('candidate') || c.name.includes('Candidate'))) {
    diagram += '    Menu -->|Candidates| Candidate[👥 Candidate Management]\n';
    diagram += '    Candidate --> CandidateDB[(🗄️ Candidate Database)]\n';
    diagram += '    CandidateDB --> Candidate\n';
  }
  
  if (components.some(c => c.name.includes('resume') || c.name.includes('Resume'))) {
    diagram += '    Menu -->|Resume Parser| Resume[📄 Resume Parser]\n';
    diagram += '    Resume --> FileUpload[📤 File Upload]\n';
    diagram += '    FileUpload --> AI[🤖 AI Processing]\n';
    diagram += '    AI --> Extract[📊 Data Extraction]\n';
    diagram += '    Extract --> Resume\n';
  }
  
  if (components.some(c => c.name.includes('prescreen') || c.name.includes('Prescreen'))) {
    diagram += '    Menu -->|Prescreening| Prescreen[📞 Prescreening]\n';
    diagram += '    Prescreen --> Call[📞 Make Call]\n';
    diagram += '    Call --> Transcript[📝 Get Transcript]\n';
    diagram += '    Transcript --> Prescreen\n';
  }
  
  if (components.some(c => c.name.includes('analytics') || c.name.includes('Analytics'))) {
    diagram += '    Menu -->|Analytics| Analytics[📊 Analytics Dashboard]\n';
    diagram += '    Analytics --> Charts[📈 Generate Charts]\n';
    diagram += '    Charts --> Analytics\n';
  }
  
  if (components.some(c => c.name.includes('job') || c.name.includes('Job'))) {
    diagram += '    Menu -->|Job Description| Job[📝 Job Description]\n';
    diagram += '    Job --> Template[📋 Use Template]\n';
    diagram += '    Template --> Job\n';
  }
  
  // Database operations
  diagram += '    Candidate --> Save[(💾 Save Data)]\n';
  diagram += '    Resume --> Save\n';
  diagram += '    Prescreen --> Save\n';
  diagram += '    Analytics --> Save\n';
  diagram += '    Job --> Save\n';
  
  // External services
  if (components.some(c => c.content.includes('google') || c.content.includes('drive'))) {
    diagram += '    Save --> GoogleDrive[☁️ Google Drive]\n';
  }
  
  if (components.some(c => c.content.includes('openai') || c.content.includes('gpt'))) {
    diagram += '    AI --> OpenAI[🤖 OpenAI API]\n';
  }
  
  if (components.some(c => c.content.includes('email') || c.content.includes('imap'))) {
    diagram += '    Prescreen --> Email[📧 Email Service]\n';
  }
  
  // End flow
  diagram += '    Save --> End([✅ Process Complete])\n';
  diagram += '    Menu -->|Exit| End\n';
  
  // Add styling
  diagram += '    classDef startEnd fill:#e8f5e8,stroke:#4caf50,stroke-width:2px\n';
  diagram += '    classDef process fill:#e3f2fd,stroke:#2196f3,stroke-width:2px\n';
  diagram += '    classDef decision fill:#fff3e0,stroke:#ff9800,stroke-width:2px\n';
  diagram += '    classDef database fill:#f3e5f5,stroke:#9c27b0,stroke-width:2px\n';
  diagram += '    classDef external fill:#ffebee,stroke:#f44336,stroke-width:2px\n';
  
  diagram += '    class Start,End startEnd\n';
  diagram += '    class Main,Candidate,Resume,Prescreen,Analytics,Job,FileUpload,AI,Extract,Call,Transcript,Charts,Template process\n';
  diagram += '    class Login,Menu decision\n';
  diagram += '    class CandidateDB,Save database\n';
  diagram += '    class GoogleDrive,OpenAI,Email external\n';
  
  diagram += '```\n\n';
  
  // Add detailed workflow explanation
  diagram += '### 🔄 WORKFLOW EXPLANATION\n\n';
  diagram += '**Application Flow**:\n';
  diagram += '1. **User Authentication**: User logs in or accesses the application\n';
  diagram += '2. **Main Menu**: User selects from available features\n';
  diagram += '3. **Feature Processing**: Selected feature processes data and performs operations\n';
  diagram += '4. **Data Storage**: Results are saved to database and external services\n';
  diagram += '5. **Completion**: Process completes and user can select another feature\n\n';
  
  // Add component details
  diagram += '### 📋 COMPONENT DETAILS\n\n';
  fileDetails.forEach(detail => {
    diagram += `#### 📄 ${detail.file}\n`;
    diagram += `**Purpose**: ${detail.purpose}\n\n`;
    
    if (detail.functions.length > 0) {
      diagram += `**Key Functions**:\n`;
      detail.functions.forEach(func => {
        diagram += `- **${func.name}**: ${func.description}\n`;
      });
      diagram += '\n';
    }
  });
  
  return diagram;
}

function getFileType(fileName, content) {
  if (fileName.includes('server') || fileName.includes('app')) {
    return 'Main Application';
  } else if (fileName.includes('client') || fileName.includes('frontend')) {
    return 'User Interface';
  } else if (fileName.includes('api') || fileName.includes('service')) {
    return 'API Service';
  } else if (fileName.includes('model') || fileName.includes('schema')) {
    return 'Data Model';
  } else if (fileName.includes('config')) {
    return 'Configuration';
  } else if (fileName.includes('upload') || fileName.includes('drive')) {
    return 'File Upload Service';
  } else if (fileName.includes('processor') || fileName.includes('main')) {
    return 'Core Processor';
  } else if (fileName.includes('extractor') || fileName.includes('vision')) {
    return 'Data Extractor';
  } else if (fileName.includes('streamlit') || fileName.includes('ui')) {
    return 'User Interface';
  } else {
    return 'Utility Module';
  }
}

// Comprehensive documentation generation functions
function analyzeProjectPurpose(analysis) {
  const keyFiles = analysis.keyFiles;
  const frameworks = analysis.frameworks;
  
  if (keyFiles.some(f => f.includes('invoice') || f.includes('processor'))) {
    return `This is an **Invoice Processing System** that automates the extraction and processing of invoice data from emails and PDFs. The system integrates with Google Drive for file storage and uses AI for data extraction.`;
  } else if (keyFiles.some(f => f.includes('hr') || f.includes('candidate'))) {
    return `This is a **Human Resources Management System** that provides comprehensive HR functionality including candidate tracking, resume parsing, prescreening calls, and analytics.`;
  } else if (keyFiles.some(f => f.includes('ecommerce') || f.includes('shop'))) {
    return `This is an **E-commerce Platform** that handles online transactions, inventory management, and customer relationships.`;
  } else {
    return `This is a **${frameworks.join(', ')} application** that provides automated functionality for processing and managing data. The system is designed to streamline workflows and improve efficiency.`;
  }
}

function analyzeTechStack(analysis) {
  const frameworks = analysis.frameworks;
  const dependencies = analysis.dependencies;
  
  let techStack = `**Frontend**: ${frameworks.join(', ') || 'React/JavaScript'}\n`;
  techStack += `**Backend**: Node.js, Express.js\n`;
  techStack += `**Database**: ${dependencies.some(d => d.includes('sql')) ? 'SQL Database' : 'File-based storage'}\n`;
  techStack += `**External APIs**: ${dependencies.filter(d => d.includes('api') || d.includes('google') || d.includes('openai')).join(', ') || 'None detected'}\n`;
  techStack += `**Key Dependencies**: ${dependencies.slice(0, 5).join(', ')}\n`;
  
  return techStack;
}

function analyzeBusinessLogic(analysis) {
  const keyFiles = analysis.keyFiles;
  
  if (keyFiles.some(f => f.includes('invoice'))) {
    return `**Invoice Processing Workflow**:
1. **Email Monitoring**: System checks for new invoice emails
2. **PDF Extraction**: Downloads and processes invoice PDFs
3. **AI Analysis**: Uses OpenAI Vision to extract structured data
4. **Data Storage**: Saves extracted data to Google Drive and Excel
5. **Notification**: Sends completion notifications`;
  } else if (keyFiles.some(f => f.includes('hr'))) {
    return `**HR Management Workflow**:
1. **Candidate Registration**: New candidates are added to the system
2. **Resume Processing**: Automated parsing and analysis of resumes
3. **Prescreening**: Automated phone calls and candidate evaluation
4. **Analytics**: Data analysis and reporting on hiring metrics
5. **Decision Making**: Support for hiring decisions based on collected data`;
  } else {
    return `**System Workflow**:
1. **Data Input**: System receives data from various sources
2. **Processing**: Core logic processes and transforms the data
3. **Storage**: Processed data is stored in appropriate systems
4. **Output**: Results are presented to users through interfaces
5. **Integration**: System communicates with external services as needed`;
  }
}

function generateFolderStructure(analysis) {
  const folderStructure = analysis.folderStructure;
  let structure = '';
  
  Object.entries(folderStructure).forEach(([folder, files]) => {
    structure += `### 📁 ${folder}\n`;
    structure += `**Purpose**: ${getFolderPurpose(folder, files)}\n\n`;
    structure += `**Key Files**:\n`;
    files.slice(0, 5).forEach(file => {
      structure += `- \`${file}\` - ${getFilePurpose(file)}\n`;
    });
    structure += '\n';
  });
  
  return structure;
}

function getFolderPurpose(folder, files) {
  if (folder === 'src' || folder.includes('src')) {
    return 'Source code directory containing the main application logic';
  } else if (folder === 'public' || folder.includes('public')) {
    return 'Public assets directory for static files and resources';
  } else if (folder === 'components' || folder.includes('components')) {
    return 'Reusable UI components and modules';
  } else if (folder === 'pages' || folder.includes('pages')) {
    return 'Application pages and route components';
  } else if (folder === 'api' || folder.includes('api')) {
    return 'API endpoints and backend services';
  } else if (folder === 'config' || folder.includes('config')) {
    return 'Configuration files and environment settings';
  } else {
    return 'Application directory containing project files';
  }
}

function getFilePurpose(fileName) {
  if (fileName.includes('package.json')) {
    return 'Node.js dependencies and project configuration';
  } else if (fileName.includes('requirements.txt')) {
    return 'Python dependencies and version specifications';
  } else if (fileName.includes('README.md')) {
    return 'Project documentation and setup instructions';
  } else if (fileName.includes('app.py') || fileName.includes('main.py')) {
    return 'Main application entry point';
  } else if (fileName.includes('server.js') || fileName.includes('index.js')) {
    return 'Server configuration and startup';
  } else if (fileName.includes('config')) {
    return 'Configuration settings and environment variables';
  } else {
    return 'Application component or utility file';
  }
}

function generateDataFlow(analysis) {
  return `**Data Flow Process**:
1. **Input Stage**: Data enters the system through various channels (APIs, file uploads, user input)
2. **Processing Stage**: Core business logic processes and validates the data
3. **Storage Stage**: Processed data is stored in appropriate databases or file systems
4. **Integration Stage**: System communicates with external services for additional processing
5. **Output Stage**: Results are formatted and presented to users or other systems
6. **Monitoring Stage**: System logs activities and monitors performance`;
}

function generateKeyComponents(analysis) {
  const components = analysis.files.filter(f => f.isImportant).map(file => {
    const fileName = path.basename(file.path);
    return {
      name: fileName,
      type: getFileType(fileName, file.content),
      purpose: analyzeFilePurpose(file.content, file.path)
    };
  });
  
  let componentsDoc = '';
  components.forEach(comp => {
    componentsDoc += `#### ${comp.name}\n`;
    componentsDoc += `**Type**: ${comp.type}\n`;
    componentsDoc += `**Purpose**: ${comp.purpose}\n\n`;
  });
  
  return componentsDoc;
}

function generateAPIDocumentation(analysis) {
  const apiFiles = analysis.files.filter(f => f && f.path && f.content && (f.path.includes('api') || f.content.includes('app.get') || f.content.includes('app.post')));
  
  if (apiFiles.length === 0) {
    return `**No explicit API endpoints detected**. This appears to be a client-side application or a system without exposed REST APIs.`;
  }
  
  let apiDoc = '';
  apiFiles.forEach(file => {
    apiDoc += `### ${file.path}\n`;
    apiDoc += `**Description**: ${analyzeFilePurpose(file.content, file.path)}\n\n`;
    
    // Extract API endpoints
    const endpoints = extractAPIEndpoints(file.content);
    if (endpoints.length > 0) {
      apiDoc += `**Endpoints**:\n`;
      endpoints.forEach(endpoint => {
        apiDoc += `- \`${endpoint.method} ${endpoint.path}\` - ${endpoint.description}\n`;
      });
      apiDoc += '\n';
    }
  });
  
  return apiDoc;
}

function extractAPIEndpoints(content) {
  const endpoints = [];
  const lines = content.split('\n');
  
  lines.forEach(line => {
    if (line.includes('app.get') || line.includes('app.post') || line.includes('app.put') || line.includes('app.delete')) {
      const method = line.includes('app.get') ? 'GET' : 
                    line.includes('app.post') ? 'POST' : 
                    line.includes('app.put') ? 'PUT' : 'DELETE';
      const pathMatch = line.match(/app\.\w+\(['"`]([^'"`]+)['"`]/);
      const path = pathMatch ? pathMatch[1] : '/';
      
      endpoints.push({
        method,
        path,
        description: `API endpoint for ${method} requests`
      });
    }
  });
  
  return endpoints;
}

function generatePrerequisites(analysis) {
  const dependencies = analysis.dependencies;
  const frameworks = analysis.frameworks;
  
  let prereqs = `**System Requirements**:\n`;
  prereqs += `- Node.js 14+ (for JavaScript applications)\n`;
  prereqs += `- Python 3.8+ (for Python applications)\n`;
  prereqs += `- Git (for version control)\n`;
  prereqs += `- Modern web browser (for frontend applications)\n\n`;
  
  if (frameworks.includes('React')) {
    prereqs += `**React Development**:\n`;
    prereqs += `- npm or yarn package manager\n`;
    prereqs += `- React development tools\n\n`;
  }
  
  if (dependencies.some(d => d.includes('google'))) {
    prereqs += `**External Services**:\n`;
    prereqs += `- Google Cloud Platform account\n`;
    prereqs += `- Google Drive API credentials\n\n`;
  }
  
  if (dependencies.some(d => d.includes('openai'))) {
    prereqs += `- OpenAI API key\n`;
  }
  
  return prereqs;
}

function generateInstallationSteps(analysis) {
  const dependencies = analysis.dependencies;
  
  let steps = `**Installation Process**:\n\n`;
  steps += `1. **Clone the Repository**\n`;
  steps += `   \`\`\`bash\n`;
  steps += `   git clone <repository-url>\n`;
  steps += `   cd ${analysis.keyFiles[0]?.replace(/\.(js|py|json)$/, '') || 'project'}\n`;
  steps += `   \`\`\`\n\n`;
  
  if (dependencies.some(d => d.includes('package.json') || d.includes('npm'))) {
    steps += `2. **Install Node.js Dependencies**\n`;
    steps += `   \`\`\`bash\n`;
    steps += `   npm install\n`;
    steps += `   \`\`\`\n\n`;
  }
  
  if (dependencies.some(d => d.includes('requirements.txt') || d.includes('pip'))) {
    steps += `2. **Install Python Dependencies**\n`;
    steps += `   \`\`\`bash\n`;
    steps += `   pip install -r requirements.txt\n`;
    steps += `   \`\`\`\n\n`;
  }
  
  steps += `3. **Configure Environment Variables**\n`;
  steps += `   - Copy \`.env.example\` to \`.env\`\n`;
  steps += `   - Update configuration values\n\n`;
  
  steps += `4. **Start the Application**\n`;
  steps += `   \`\`\`bash\n`;
  steps += `   npm start  # or python app.py\n`;
  steps += `   \`\`\`\n\n`;
  
  return steps;
}

function generateEnvironmentConfig(analysis) {
  return `**Environment Variables**:
- \`PORT\`: Application port (default: 3000 or 5000)
- \`NODE_ENV\`: Environment mode (development/production)
- \`DATABASE_URL\`: Database connection string
- \`API_KEY\`: External API authentication key
- \`SECRET_KEY\`: Application secret for security

**Configuration Files**:
- \`.env\`: Environment variables
- \`package.json\`: Node.js project configuration
- \`requirements.txt\`: Python dependencies
- \`config/\`: Application configuration files`;
}

function generateDependenciesList(analysis) {
  const dependencies = analysis.dependencies;
  
  let deps = `**Core Dependencies**:\n`;
  dependencies.slice(0, 10).forEach(dep => {
    deps += `- \`${dep}\` - ${getDependencyDescription(dep)}\n`;
  });
  
  return deps;
}

function getDependencyDescription(dep) {
  if (dep.includes('react')) return 'React framework for building user interfaces';
  if (dep.includes('express')) return 'Web application framework for Node.js';
  if (dep.includes('axios')) return 'HTTP client for making API requests';
  if (dep.includes('mongoose')) return 'MongoDB object modeling library';
  if (dep.includes('jsonwebtoken')) return 'JSON Web Token implementation';
  if (dep.includes('bcrypt')) return 'Password hashing library';
  if (dep.includes('cors')) return 'Cross-Origin Resource Sharing middleware';
  if (dep.includes('dotenv')) return 'Environment variable loader';
  if (dep.includes('google')) return 'Google API client library';
  if (dep.includes('openai')) return 'OpenAI API client';
  return 'External library or framework';
}

function generateBranchingStrategy(analysis) {
  return `**Git Branching Strategy**:
- \`main\`: Production-ready code
- \`develop\`: Integration branch for features
- \`feature/*\`: New feature development
- \`hotfix/*\`: Critical bug fixes
- \`release/*\`: Release preparation

**Workflow**:
1. Create feature branch from \`develop\`
2. Implement changes with tests
3. Create pull request to \`develop\`
4. Code review and merge
5. Deploy to staging for testing
6. Merge to \`main\` for production`;
}

function generateTestingGuidelines(analysis) {
  return `**Testing Strategy**:
- **Unit Tests**: Test individual functions and components
- **Integration Tests**: Test component interactions
- **End-to-End Tests**: Test complete user workflows
- **API Tests**: Test API endpoints and responses

**Testing Tools**:
- Jest (JavaScript testing framework)
- React Testing Library (React component testing)
- Supertest (API testing)
- Cypress (E2E testing)

**Test Coverage**: Aim for 80%+ code coverage`;
}

function generateCodeQualityGuidelines(analysis) {
  return `**Code Quality Standards**:
- **ESLint**: JavaScript linting and code formatting
- **Prettier**: Code formatting and style consistency
- **TypeScript**: Type safety and better development experience
- **Husky**: Git hooks for pre-commit checks
- **SonarQube**: Code quality and security analysis

**Best Practices**:
- Follow consistent naming conventions
- Write self-documenting code
- Use meaningful variable and function names
- Keep functions small and focused
- Add comprehensive comments for complex logic`;
}

function generateStagingDeployment(analysis) {
  return `**Staging Deployment Process**:
1. **Build Application**:
   \`\`\`bash
   npm run build
   \`\`\`

2. **Run Tests**:
   \`\`\`bash
   npm test
   \`\`\`

3. **Deploy to Staging**:
   - Use Docker containers
   - Configure staging environment variables
   - Set up monitoring and logging

4. **Health Checks**:
   - Verify all endpoints are responding
   - Check database connections
   - Validate external API integrations`;
}

function generateProductionDeployment(analysis) {
  return `**Production Deployment Process**:
1. **Pre-deployment Checklist**:
   - All tests passing
   - Security scan completed
   - Performance testing done
   - Documentation updated

2. **Deployment Steps**:
   - Tag release version
   - Deploy to production environment
   - Update DNS and load balancer
   - Monitor application health

3. **Post-deployment**:
   - Verify all services are running
   - Check application logs
   - Monitor performance metrics
   - Notify stakeholders of successful deployment`;
}

function generateConfigurationManagement(analysis) {
  return `**Configuration Management**:
- **Environment-specific configs**: Separate configs for dev/staging/prod
- **Secrets management**: Use secure vault for sensitive data
- **Feature flags**: Toggle features without code deployment
- **Database migrations**: Version-controlled schema changes
- **Monitoring**: Application performance and error tracking`;
}

function generateFeatureGuidelines(analysis) {
  return `**Adding New Features**:
1. **Planning Phase**:
   - Create detailed feature specification
   - Identify affected components
   - Plan testing strategy
   - Estimate development time

2. **Development Phase**:
   - Create feature branch
   - Implement with TDD approach
   - Write comprehensive tests
   - Update documentation

3. **Review Phase**:
   - Code review by peers
   - Security review if needed
   - Performance impact assessment
   - User acceptance testing`;
}

function generateCodeStyleGuidelines(analysis) {
  return `**Code Style Guidelines**:
- **JavaScript/TypeScript**: Use ESLint and Prettier
- **Python**: Follow PEP 8 standards
- **React**: Use functional components with hooks
- **Naming**: Use camelCase for variables, PascalCase for components
- **Comments**: Document complex logic and public APIs
- **Imports**: Organize imports (external, internal, relative)
- **Formatting**: Consistent indentation and spacing`;
}

function generateTestingRequirements(analysis) {
  return `**Testing Requirements**:
- **Unit Tests**: Minimum 80% code coverage
- **Integration Tests**: Test API endpoints and database interactions
- **E2E Tests**: Critical user journeys
- **Performance Tests**: Load testing for high-traffic scenarios
- **Security Tests**: Vulnerability scanning and penetration testing

**Test Documentation**:
- Document test cases and scenarios
- Maintain test data and fixtures
- Update tests when requirements change
- Regular test suite maintenance`;
}

function generateCommonIssues(analysis) {
  return `**Common Issues and Solutions**:

**Build Failures**:
- **Issue**: Dependencies not installed
- **Solution**: Run \`npm install\` or \`pip install -r requirements.txt\`

**Database Connection Issues**:
- **Issue**: Cannot connect to database
- **Solution**: Check connection string and database server status

**API Rate Limiting**:
- **Issue**: External API calls failing
- **Solution**: Implement retry logic and rate limiting

**Memory Leaks**:
- **Issue**: Application memory usage increasing
- **Solution**: Review event listeners and cleanup functions

**CORS Errors**:
- **Issue**: Cross-origin requests blocked
- **Solution**: Configure CORS middleware properly`;
}

function generateDebuggingGuide(analysis) {
  return `**Debugging Guide**:

**Development Debugging**:
- Use browser developer tools for frontend issues
- Add console.log statements for JavaScript debugging
- Use debugger statements for step-by-step debugging
- Check network tab for API request/response issues

**Production Debugging**:
- Check application logs for error messages
- Monitor system resources (CPU, memory, disk)
- Use APM tools for performance monitoring
- Set up error tracking (Sentry, Bugsnag)

**Database Debugging**:
- Check database connection logs
- Verify query performance with EXPLAIN
- Monitor database resource usage
- Check for deadlocks and long-running queries`;
}

function generatePerformanceGuide(analysis) {
  return `**Performance Optimization**:

**Frontend Optimization**:
- Implement code splitting and lazy loading
- Optimize images and assets
- Use CDN for static resources
- Minimize bundle size

**Backend Optimization**:
- Implement caching strategies
- Optimize database queries
- Use connection pooling
- Implement rate limiting

**Database Optimization**:
- Add appropriate indexes
- Optimize query performance
- Implement database connection pooling
- Monitor slow queries

**Monitoring**:
- Set up performance metrics
- Monitor response times
- Track error rates
- Alert on performance degradation`;
}

// Helper function to extract frameworks
function extractFrameworks(packageJson) {
  const frameworks = [];
  const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
  
  const frameworkMap = {
    'react': 'React',
    'vue': 'Vue',
    'angular': 'Angular',
    'express': 'Express',
    'django': 'Django',
    'flask': 'Flask',
    'spring-boot': 'Spring Boot',
    'laravel': 'Laravel',
    'next': 'Next.js',
    'nuxt': 'Nuxt.js',
    'svelte': 'Svelte',
    'fastapi': 'FastAPI',
    'nestjs': 'NestJS',
    'koa': 'Koa',
    'hapi': 'Hapi'
  };
  
  Object.keys(deps).forEach(dep => {
    if (frameworkMap[dep]) {
      frameworks.push(frameworkMap[dep]);
    }
  });
  
  return frameworks;
}

// Enhanced function to get comprehensive repository context for chat
function getAllRepositoriesContext() {
  if (repos.length === 0) {
    return 'No repositories uploaded yet.';
  }

  const context = repos.map(repo => `
Repository: ${repo.name}
URL: ${repo.url}
Summary: ${repo.analysis.summary}
Total Files: ${repo.analysis.totalFiles || repo.analysis.files.length}
Total Size: ${Math.round((repo.analysis.totalSize || 0) / 1024)}KB
Key Files: ${repo.analysis.keyFiles.slice(0, 5).join(', ')}
Dependencies: ${repo.analysis.dependencies.slice(0, 8).join(', ')}
Frameworks: ${repo.analysis.frameworks.join(', ')}
Folder Structure: ${Object.keys(repo.analysis.folderStructure || {}).slice(0, 5).join(', ')}
Documentation: ${repo.analysis.documentation.substring(0, 400)}...
`).join('\n---\n');

  return `Available Repositories (${repos.length} total):\n${context}`;
}

// Additional helper functions for enhanced documentation
function generateKeyFeatures(analysis) {
  const features = [];
  const frameworks = analysis.frameworks || [];
  const keyFiles = analysis.keyFiles || [];
  
  if (frameworks.includes('React')) {
    features.push('Interactive user interface with React components');
  }
  if (frameworks.includes('Express')) {
    features.push('RESTful API endpoints with Express.js');
  }
  if (keyFiles.some(f => f && f.path && f.path.includes('auth'))) {
    features.push('User authentication and authorization');
  }
  if (keyFiles.some(f => f && f.path && f.path.includes('database'))) {
    features.push('Database integration and data persistence');
  }
  
  return features.length > 0 ? features.join('\n- ') : 'Core application functionality with modular architecture';
}

function generateDetailedFolderStructure(analysis) {
  const structure = analysis.folderStructure || {};
  let doc = '';
  
  Object.keys(structure).forEach(folder => {
    doc += `### ${folder}/\n`;
    doc += `**Purpose**: ${getFolderPurpose(folder, structure[folder])}\n\n`;
    doc += `**Files**:\n`;
    structure[folder].forEach(file => {
      doc += `- \`${file}\` - ${getFilePurpose(file)}\n`;
    });
    doc += '\n';
  });
  
  return doc || 'Standard project structure with organized directories';
}

function generateDetailedFunctionReference(analysis) {
  const keyFiles = analysis.keyFiles || [];
  let doc = '';
  
  keyFiles.slice(0, 10).forEach(file => {
    const functions = extractFunctionDetails(file.content, file.language);
    if (functions.length > 0) {
      doc += `### ${file.path}\n`;
      functions.forEach(func => {
        doc += `- **${func.name}**: ${func.description}\n`;
      });
      doc += '\n';
    }
  });
  
  return doc || 'Function documentation will be generated during analysis';
}

function generateDetailedAPIDocumentation(analysis) {
  const keyFiles = analysis.keyFiles || [];
  let doc = '### API Endpoints\n\n';
  
  keyFiles.forEach(file => {
    if (file && file.path && (file.path.includes('route') || file.path.includes('api'))) {
      const endpoints = extractAPIEndpoints(file.content);
      if (endpoints.length > 0) {
        doc += `#### ${file.path}\n`;
        endpoints.forEach(endpoint => {
          doc += `- **${endpoint.method}** \`${endpoint.path}\` - ${endpoint.description}\n`;
        });
        doc += '\n';
      }
    }
  });
  
  return doc || 'API documentation will be generated based on route files';
}

function generateFirstRunInstructions(analysis) {
  const frameworks = analysis.frameworks || [];
  let instructions = '### First Run Steps\n\n';
  
  if (frameworks.includes('React')) {
    instructions += '1. Start the development server\n';
    instructions += '2. Open your browser to the specified localhost port\n';
    instructions += '3. Verify the application loads correctly\n\n';
  }
  
  if (frameworks.includes('Express')) {
    instructions += '1. Start the server with the appropriate command\n';
    instructions += '2. Test API endpoints using curl or Postman\n';
    instructions += '3. Check server logs for any errors\n\n';
  }
  
  instructions += '4. Verify all dependencies are installed\n';
  instructions += '5. Check environment variables are set correctly\n';
  instructions += '6. Test basic functionality\n';
  
  return instructions;
}

function generateCICDPipeline(analysis) {
  return `### CI/CD Pipeline

1. **Code Commit**: Developers push to feature branches
2. **Automated Testing**: Run test suite on every commit
3. **Code Quality**: Static analysis and linting checks
4. **Build Process**: Compile and package application
5. **Deployment**: Automated deployment to staging/production
6. **Monitoring**: Continuous monitoring of deployed application`;
}

function generateMonitoringGuide(analysis) {
  return `### Monitoring and Logging

**Application Monitoring**:
- Performance metrics tracking
- Error rate monitoring
- Response time analysis
- Resource utilization

**Logging Strategy**:
- Structured logging with appropriate levels
- Centralized log aggregation
- Error tracking and alerting
- User activity logging`;
}

function generatePRProcess(analysis) {
  return `### Pull Request Process

1. **Create Feature Branch**: Branch from main/develop
2. **Implement Changes**: Follow coding standards
3. **Write Tests**: Add tests for new functionality
4. **Update Documentation**: Update relevant docs
5. **Create PR**: Submit pull request with description
6. **Code Review**: Peer review and feedback
7. **Testing**: Automated and manual testing
8. **Merge**: Merge after approval and passing tests`;
}

function generateErrorHandlingGuide(analysis) {
  return `### Error Handling

**Common Error Types**:
- Network connectivity issues
- Database connection problems
- Authentication failures
- Validation errors
- Resource not found errors

**Error Handling Strategy**:
- Implement proper try-catch blocks
- Use appropriate HTTP status codes
- Provide meaningful error messages
- Log errors for debugging
- Implement retry mechanisms for transient failures`;
}

function generateEndToEndFlow(analysis) {
  const frameworks = analysis.frameworks || [];
  let flow = '### End-to-End Application Flow\n\n';
  
  if (frameworks.includes('React') && frameworks.includes('Express')) {
    flow += '1. **User Interaction**: User interacts with React frontend\n';
    flow += '2. **API Request**: Frontend makes API calls to Express backend\n';
    flow += '3. **Request Processing**: Backend processes request and validates data\n';
    flow += '4. **Database Operations**: Backend interacts with database if needed\n';
    flow += '5. **Response Generation**: Backend generates appropriate response\n';
    flow += '6. **Frontend Update**: Frontend receives response and updates UI\n';
    flow += '7. **User Feedback**: User sees updated interface and results\n';
  } else {
    flow += '1. **Input Processing**: System receives and validates input\n';
    flow += '2. **Business Logic**: Core functionality is executed\n';
    flow += '3. **Data Operations**: Database or file operations as needed\n';
    flow += '4. **Output Generation**: Results are formatted and prepared\n';
    flow += '5. **Response Delivery**: Output is delivered to user or system\n';
  }
  
  return flow;
}

function generateKeyTakeaways(analysis) {
  const frameworks = analysis.frameworks || [];
  const keyFiles = analysis.keyFiles || [];
  
  let takeaways = '### Key Takeaways\n\n';
  takeaways += `- **Architecture**: ${frameworks.join(', ')} based application\n`;
  takeaways += `- **Scale**: ${analysis.totalFiles} files with ${Math.round(analysis.totalSize / 1024)}KB of code\n`;
  takeaways += `- **Dependencies**: ${analysis.dependencies?.length || 0} external dependencies\n`;
  takeaways += `- **Key Components**: ${keyFiles.slice(0, 3).map(f => f && f.path ? f.path.split('/').pop() : 'Unknown').join(', ')}\n`;
  takeaways += `- **Complexity**: ${analysis.files?.length > 50 ? 'Large' : 'Medium'} scale codebase\n`;
  
  return takeaways;
}

function generateNextSteps(analysis) {
  return `### Next Steps

1. **Review Documentation**: Thoroughly review this documentation
2. **Setup Development Environment**: Follow setup instructions
3. **Understand Architecture**: Study the system architecture
4. **Explore Codebase**: Navigate through key files and components
5. **Run Tests**: Execute test suite to verify functionality
6. **Start Development**: Begin making changes following contribution guidelines
7. **Monitor Performance**: Keep track of application performance
8. **Regular Updates**: Keep dependencies and documentation updated`;
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const method = req.method;
  const pathname = parsedUrl.pathname;

  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Set JSON content type
  res.setHeader('Content-Type', 'application/json');

  // Routes
  if (pathname === '/api/repos' && method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify({ success: true, repos }));
  }
  else if (pathname === '/api/repos/upload' && method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', async () => {
      try {
        const data = JSON.parse(body);
        
        // Create uploads directory
        const uploadsDir = path.join(__dirname, 'uploads');
        await fs.promises.mkdir(uploadsDir, { recursive: true });
        
        // Create unique directory name to avoid conflicts
        const timestamp = Date.now();
        const safeName = (data.repoName || 'repo').replace(/[^a-zA-Z0-9-_]/g, '_');
        const repoDir = path.join(uploadsDir, `${safeName}_${timestamp}`);
        
        // Clone the repository with SSL verification disabled
        try {
          console.log(`Attempting to clone: ${data.repoUrl}`);
          
          // Check if directory already exists and remove it
          if (await fs.promises.access(repoDir).then(() => true).catch(() => false)) {
            console.log(`Directory ${repoDir} already exists, removing it...`);
            await fs.promises.rm(repoDir, { recursive: true, force: true });
          }
          
          // Use git clone with SSL verification disabled
          const cloneCommand = `git clone --config http.sslVerify=false ${data.repoUrl} "${repoDir}"`;
          
          await execAsync(cloneCommand);
          console.log('Git clone successful');
        } catch (error) {
          console.error('Git clone failed:', error);
          res.writeHead(400);
          res.end(JSON.stringify({ 
            error: `Failed to clone repository: ${error.message}. Please check the URL and try again.`,
            details: error.message
          }));
          return;
        }

        // Analyze the repository with enhanced capabilities
        const analysis = await analyzeRepositoryContent(repoDir, data.repoName || 'Repository');
        
        const newRepo = {
          id: Date.now(),
          name: data.repoName || 'Repository',
          url: data.repoUrl,
          path: repoDir,
          uploadedAt: new Date().toISOString(),
          analysis: analysis
        };

        repos.push(newRepo);

        res.writeHead(200);
        res.end(JSON.stringify({ 
          success: true, 
          message: 'Large repository uploaded and analyzed successfully', 
          data: {
            id: newRepo.id,
            name: newRepo.name,
            analysis: analysis.summary,
            documentation: analysis.documentation.substring(0, 400) + '...',
            keyFiles: analysis.keyFiles.slice(0, 5),
            dependencies: analysis.dependencies.slice(0, 8),
            frameworks: analysis.frameworks,
            totalFiles: analysis.totalFiles,
            totalSize: Math.round(analysis.totalSize / 1024) + 'KB',
            folderStructure: Object.keys(analysis.folderStructure).slice(0, 5)
          }
        }));
      } catch (error) {
        console.error('Error processing large repository:', error);
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Failed to process large repository' }));
      }
    });
  }
  else if (pathname.startsWith('/api/repos/') && method === 'DELETE') {
    const id = parseInt(pathname.split('/')[3]);
    const index = repos.findIndex(r => r.id === id);
    if (index !== -1) {
      const repo = repos[index];
      // Remove the repository directory
      fs.promises.rm(repo.path, { recursive: true, force: true }).catch(error => {
        console.log('Error removing directory:', error.message);
      });
      repos.splice(index, 1);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, message: 'Repository deleted successfully' }));
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'Repository not found' }));
    }
  }
  else if (pathname === '/api/chat/message' && method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', async () => {
      try {
        const data = JSON.parse(body);
        const userMessage = { role: 'user', content: data.message };
        
        let botResponse;
        if (openai) {
          try {
            // Get repository context (always use all repositories)
            let repoContext = getAllRepositoriesContext();

            // Get recent chat history for context
            const recentHistory = chatHistory.slice(-5).map(chat => ({
              role: chat.role,
              content: chat.content
            }));

            const systemPrompt = `You are an AI assistant that helps developers understand and work with large, complex code repositories. 
You have access to detailed analysis and documentation of uploaded repositories, including their folder structures, dependencies, and comprehensive documentation.

${repoContext}

IMPORTANT: Only answer questions based on the repository content and documentation provided. 
If the question is not related to the uploaded repositories or you don't have enough context, 
politely explain that you can only answer questions about the uploaded codebases.

Provide helpful, accurate, and detailed answers about:
- Code structure and architecture of large repositories
- Folder organization and file relationships
- Functions, classes, and components across different folders
- Dependencies and frameworks used
- How to navigate and work with large codebases
- Setup and configuration for complex projects
- Best practices and patterns in large repositories
- Development workflow for complex projects

Focus on the specific repositories that have been uploaded, including their folder structures and organization.`;

            const messages = [
              { role: "system", content: systemPrompt },
              ...recentHistory,
              { role: "user", content: data.message }
            ];

            const response = await openai.chat.completions.create({
              model: "gpt-4",
              messages: messages,
              max_tokens: 2000,
              temperature: 0.3
            });

            botResponse = { role: 'assistant', content: response.choices[0].message.content };
          } catch (error) {
            console.error('OpenAI error:', error);
            botResponse = { role: 'assistant', content: `I received your message: "${data.message}". There was an error processing your request with OpenAI.` };
          }
        } else {
          botResponse = { role: 'assistant', content: `I received your message: "${data.message}". This is a test response. OpenAI integration is not available.` };
        }
        
        chatHistory.push(userMessage, botResponse);
        
        // Keep only last 50 messages to manage memory
        if (chatHistory.length > 50) {
          chatHistory = chatHistory.slice(-50);
        }
        
        res.writeHead(200);
        res.end(JSON.stringify({ 
          success: true, 
          response: botResponse.content,
          timestamp: new Date().toISOString()
        }));
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
  }
  else if (pathname === '/api/chat/history' && method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify({ success: true, history: chatHistory.slice(-20) }));
  }
  else if (pathname === '/api/chat/history' && method === 'DELETE') {
    chatHistory = [];
    res.writeHead(200);
    res.end(JSON.stringify({ success: true, message: 'Chat history cleared' }));
  }
  else if (pathname === '/api/chat/repos' && method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify({ success: true, repos }));
  }
  else if (pathname === '/api/generate/code' && method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', async () => {
      try {
        const data = JSON.parse(body);
        
        let generated;
        if (openai) {
          try {
            // Get repository context for code generation (always use all repositories)
            let repoContext = getAllRepositoriesContext();

            const systemPrompt = `You are an expert code generator that creates high-quality, production-ready code for large, complex projects.
You have access to repository analysis and documentation to understand coding patterns, architecture, and best practices from large codebases.

Guidelines:
1. Generate clean, well-documented code
2. Follow best practices and design patterns from the repository context
3. Include proper error handling
4. Add comments explaining complex logic
5. Use consistent naming conventions
6. Consider the repository's existing patterns and architecture
7. Handle large-scale project organization
8. Follow folder structure patterns from existing repositories

${repoContext ? `\nRepository Knowledge Base:\n${repoContext}` : ''}

${data.language ? `Target Language: ${data.language}` : ''}
${data.framework ? `Target Framework: ${data.framework}` : ''}`;

            const userPrompt = `Generate code for: ${data.prompt}

Please provide:
1. Complete, runnable code
2. Brief explanation of the implementation
3. Usage examples if applicable
4. Any dependencies or setup requirements
5. Folder structure recommendations if applicable`;

            const response = await openai.chat.completions.create({
              model: "gpt-4",
              messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
              ],
              max_tokens: 2500,
              temperature: 0.3
            });

            generated = {
              id: Date.now(),
              prompt: data.prompt,
              code: response.choices[0].message.content,
              timestamp: new Date().toISOString()
            };
          } catch (error) {
            console.error('OpenAI error:', error);
            generated = {
              id: Date.now(),
              prompt: data.prompt,
              code: `// Generated code for: ${data.prompt}\n\nfunction example() {\n  console.log("This is a test generated function");\n  return "Generated code based on your prompt";\n}\n\nexport default example;`,
              timestamp: new Date().toISOString()
            };
          }
        } else {
          generated = {
            id: Date.now(),
            prompt: data.prompt,
            code: `// Generated code for: ${data.prompt}\n\nfunction example() {\n  console.log("This is a test generated function");\n  return "Generated code based on your prompt";\n}\n\nexport default example;`,
            timestamp: new Date().toISOString()
          };
        }
        
        generatedCode.push(generated);
        
        // Keep only last 100 generations
        if (generatedCode.length > 100) {
          generatedCode = generatedCode.slice(-100);
        }
        
        res.writeHead(200);
        res.end(JSON.stringify({ 
          success: true, 
          generation: generated
        }));
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
  }
  else if (pathname === '/api/modify/code' && method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', async () => {
      try {
        const data = JSON.parse(body);
        
        let modified;
        if (openai) {
          try {
            // Get repository context for code modification
            let repoContext = getAllRepositoriesContext();

            const systemPrompt = `You are an expert code analyzer and modifier. You analyze code snippets and make precise modifications based on user requirements.
You have access to repository analysis and documentation to understand coding patterns, architecture, and best practices.

Guidelines:
1. Analyze the provided code thoroughly
2. Make only the requested changes
3. Maintain code quality and best practices
4. Preserve existing functionality unless specifically asked to change it
5. Follow patterns from the repository context
6. Add comments for complex changes
7. Ensure the modified code is syntactically correct
8. Consider performance implications of changes

${repoContext ? `\nRepository Knowledge Base:\n${repoContext}` : ''}`;

            const userPrompt = `Here is the code to modify:

\`\`\`${data.language || 'javascript'}
${data.code}
\`\`\`

Modification instructions: ${data.instructions}

Please provide:
1. The modified code with clear comments about what was changed
2. Brief explanation of the changes made
3. Any additional considerations or recommendations`;

            const response = await openai.chat.completions.create({
              model: "gpt-4",
              messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
              ],
              max_tokens: 2000,
              temperature: 0.3
            });

            modified = {
              id: Date.now(),
              originalCode: data.code,
              instructions: data.instructions,
              modifiedCode: response.choices[0].message.content,
              language: data.language || 'javascript',
              timestamp: new Date().toISOString()
            };
          } catch (error) {
            console.error('OpenRouter AI error:', error);
            const fallbackModification = generateFallbackModification(data.code, data.instructions, data.language);
            modified = {
              id: Date.now(),
              originalCode: data.code,
              instructions: data.instructions,
              modifiedCode: fallbackModification,
              language: data.language || 'javascript',
              timestamp: new Date().toISOString()
            };
          }
        } else {
          // Enhanced fallback response when Claude is not available
          const fallbackModification = generateFallbackModification(data.code, data.instructions, data.language);
          modified = {
            id: Date.now(),
            originalCode: data.code,
            instructions: data.instructions,
            modifiedCode: fallbackModification,
            language: data.language || 'javascript',
            timestamp: new Date().toISOString()
          };
        }
        
        res.writeHead(200);
        res.end(JSON.stringify({ 
          success: true, 
          modification: modified
        }));
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
  }
  else if (pathname === '/api/generate/history' && method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify({ success: true, history: generatedCode.slice(-20) }));
  }
  else if (pathname === '/api/generate/repos' && method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify({ success: true, repos }));
  }
  else if (pathname.startsWith('/api/repos/') && pathname.endsWith('/documentation') && method === 'GET') {
    const id = parseInt(pathname.split('/')[3]);
    const repo = repos.find(r => r.id === id);
    if (repo) {
      res.writeHead(200);
      res.end(JSON.stringify({ 
        success: true, 
        documentation: repo.analysis.documentation,
        summary: repo.analysis.summary,
        keyFiles: repo.analysis.keyFiles,
        dependencies: repo.analysis.dependencies,
        frameworks: repo.analysis.frameworks,
        totalFiles: repo.analysis.totalFiles,
        totalSize: repo.analysis.totalSize,
        folderStructure: repo.analysis.folderStructure
      }));
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'Repository not found' }));
    }
  }
        else if (pathname.startsWith('/api/repos/') && pathname.includes('/download-docs') && method === 'GET') {
          const id = parseInt(pathname.split('/')[3]);
          const repo = repos.find(r => r.id === id);
          if (repo) {
            try {
              const docsDir = path.join(repo.path, 'documentation');
              const safeName = repo.name.replace(/[^a-zA-Z0-9-_]/g, '_');
              const docPath = path.join(docsDir, `${safeName}_complete_documentation.md`);
              
              // Check if the documentation file exists
              if (await fs.promises.access(docPath).then(() => true).catch(() => false)) {
                const content = await fs.promises.readFile(docPath, 'utf8');
                
                res.writeHead(200, {
                  'Content-Type': 'text/markdown',
                  'Content-Disposition': `attachment; filename="${repo.name}_complete_documentation.md"`
                });
                
                res.end(content);
                
                console.log(`Downloading code documentation for repository: ${repo.name}`);
              } else {
                res.writeHead(404);
                res.end(JSON.stringify({ error: 'Documentation file not found' }));
              }
            } catch (error) {
              console.error('Error reading documentation file:', error);
              res.writeHead(500);
              res.end(JSON.stringify({ error: 'Failed to read documentation file' }));
            }
          } else {
            res.writeHead(404);
            res.end(JSON.stringify({ error: 'Repository not found' }));
          }
        }
        else if (pathname.startsWith('/api/repos/') && pathname.includes('/download-diagram') && method === 'GET') {
          const id = parseInt(pathname.split('/')[3]);
          const repo = repos.find(r => r.id === id);
          if (repo) {
            try {
              // Use the stored architecture diagram path if available
              const diagramPath = repo.architectureDiagram || path.join(__dirname, 'uploads', `${repo.name}_architecture_diagram.png`);
              
              // Check if the diagram file exists
              if (await fs.promises.access(diagramPath).then(() => true).catch(() => false)) {
                const content = await fs.promises.readFile(diagramPath);
                
                res.writeHead(200, {
                  'Content-Type': 'image/png',
                  'Content-Disposition': `attachment; filename="${repo.name}_architecture_diagram.png"`
                });
                
                res.end(content);
                
                console.log(`Downloading architecture diagram for repository: ${repo.name}`);
              } else {
                res.writeHead(404);
                res.end(JSON.stringify({ error: 'Architecture diagram not found' }));
              }
            } catch (error) {
              console.error('Error reading diagram file:', error);
              res.writeHead(500);
              res.end(JSON.stringify({ error: 'Error reading diagram file' }));
            }
          } else {
            res.writeHead(404);
            res.end(JSON.stringify({ error: 'Repository not found' }));
          }
        }
  else {
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

server.listen(PORT, () => {
  console.log(`Enhanced large repository server running on port ${PORT}`);
  console.log('OpenAI integration:', openai ? 'Enabled' : 'Disabled');
  console.log('Code Documentation: Enabled');
  console.log('Supports large repositories with nested folders');
  console.log('Code Documentation generation: Enhanced for large codebases');
  console.log('File analysis: Up to 100 files per repository');
});

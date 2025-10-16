# Single File Test - COMPLETE CODEBASE DOCUMENTATION

## 📋 TABLE OF CONTENTS
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [File-by-File Analysis](#file-by-file-analysis)
4. [Function Documentation](#function-documentation)
5. [Dependencies](#dependencies)
6. [Setup Instructions](#setup-instructions)
7. [Development Guide](#development-guide)
8. [Security Considerations](#security-considerations)
9. [Performance Notes](#performance-notes)
10. [Maintenance Guide](#maintenance-guide)

---

## 📊 OVERVIEW

**Repository**: Single File Test
**Total Files**: 5
**Total Size**: 72KB
**Dependencies**: 14
**Frameworks**: 0

### What This Application Does
# Single File Test Documentation

## 1. Overview

The Single File Test is a Python application designed to automate the process of invoice processing. The application checks unread emails, processes invoices with OpenAI Vision, uploads PDFs to Google Drive folders, and updates an Excel sheet with extracted data.

## 2. Architecture

The application is organized into four main Python scripts:

- `google_drive_uploader.py`: Handles authentication and file uploads to Google Drive.
- `invoice_processor_final.py`: The main script that orchestrates the entire invoice processing flow.
- `streamlit_app.py`: A Streamlit web application that provides a user interface for the invoice processing system.
- `openai_vision_extractor.py`: Handles the extraction of data from invoices using the OpenAI Vision API.

These scripts interact with each other to form the complete invoice processing system.

## 3. Key Components

- `google_drive_uploader.py`: Contains the `GoogleDriveUploader` class that handles Google Drive API authentication and file uploads. It uses the `google-auth`, `google-auth-oauthlib`, and `google-api-python-client` libraries for Google API interactions.
- `invoice_processor_final.py`: Contains the main logic for invoice processing. It uses the `imaplib` and `email` libraries to interact with email servers, `pandas` for data manipulation, and `PyPDF2` for PDF file handling.
- `streamlit_app.py`: A Streamlit web application that provides a user interface for the invoice processing system. It uses the `streamlit` library to create the web application.
- `openai_vision_extractor.py`: Contains the `OpenAIPropertyExtractor` class that handles the extraction of data from invoices using the OpenAI Vision API. It uses the `openai` library for interacting with the OpenAI API.

## 4. Dependencies

The application uses several external libraries:

- `google-auth`, `google-auth-oauthlib`, `google-auth-httplib2`, `google-api-python-client`: For Google API interactions.
- `pandas`: For data manipulation.
- `openpyxl`: For interacting with Excel files.
- `python-dateutil`: For date and time manipulation.
- `beautifulsoup4`, `lxml`: For parsing HTML and XML.
- `email-validator`: For validating email addresses.
- `fuzzywuzzy`, `python-levenshtein`: For string matching.
- `python-dotenv`: For loading environment variables.
- `PyPDF2`: For PDF file handling.
- `streamlit`: For creating the web application.

## 5. Setup Instructions

1. Clone the repository.
2. Install the dependencies using pip: `pip install -r requirements.txt`
3. Set up your environment variables in a `.env` file.
4. Run the Streamlit app: `streamlit run streamlit_app.py`

## 6. Development Guide

To work with this codebase, you should have a good understanding of Python, Google APIs, OpenAI APIs, and the libraries listed in the dependencies. You can modify the existing scripts or add new ones as needed.

## 7. API Documentation

The application does not expose any API endpoints. It uses Google APIs and the OpenAI API, which have their own documentation.

## 8. Security Considerations

The application uses OAuth for Google API authentication, which is a secure method. However, the application handles sensitive data (invoices), so it's important to ensure that the data is handled securely and that the application is protected against common security vulnerabilities.

## 9. Performance Notes

The performance of the application depends on the number of invoices to process and the performance of the external APIs it uses. It could be optimized by processing invoices in parallel or by caching results.

## 10. Maintenance

To update the application, you can modify the existing scripts or add new ones. You should also regularly update the dependencies to their latest versions to get the latest features and security updates. Regular code reviews and testing are recommended to ensure the quality of the code.

---

## 🏗️ ARCHITECTURE

### Folder Structure
**.**:
  - requirements.txt
  - google_drive_uploader.py
  - invoice_processor_final.py
  - streamlit_app.py
  - openai_vision_extractor.py

### Key Components
- **requirements.txt**: .txt file - Core functionality
- **google_drive_uploader.py**: .py file - Core functionality
- **invoice_processor_final.py**: .py file - Core functionality
- **streamlit_app.py**: .py file - Core functionality
- **openai_vision_extractor.py**: .py file - Core functionality

---

## 📁 FILE-BY-FILE ANALYSIS


### requirements.txt
- **Language**: undefined
- **Size**: 302 bytes
- **Lines**: 15
- **Complexity**: undefined
- **Purpose**: google-auth==2.23.4
google-auth-oauthlib==1.1.0
google-auth-httplib2==0.1.1
google-api-python-client==2.108.0
pandas==2.1.3
openpyxl==3.1.2
python-dateutil==2.8.2
beautifulsoup4==4.12.2
lxml==4.9.3
em...

**Key Functions Found**:


**Code Analysis**:
```undefined
google-auth==2.23.4
google-auth-oauthlib==1.1.0
google-auth-httplib2==0.1.1
google-api-python-client==2.108.0
pandas==2.1.3
openpyxl==3.1.2
python-dateutil==2.8.2
beautifulsoup4==4.12.2
lxml==4.9.3
email-validator==2.1.0
fuzzywuzzy==0.18.0
python-levenshtein==0.21.1
python-dotenv==1.0.0
PyPDF2==3.0.1
...
```

---

### google_drive_uploader.py
- **Language**: undefined
- **Size**: 10441 bytes
- **Lines**: 289
- **Complexity**: undefined
- **Purpose**: import os
import json
import io
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googlea...

**Key Functions Found**:


**Code Analysis**:
```undefined
import os
import json
import io
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload, MediaIoBaseUpload
from googleapiclient.errors import HttpError

# Google Drive API configuration
SCOPES = ['https://www.googleapis.com/auth/drive.file']
CREDENTIALS_FILE = 'client_secret.json'
TOKEN_FILE = 'token.json'...
```

---

### invoice_processor_final.py
- **Language**: undefined
- **Size**: 44429 bytes
- **Lines**: 990
- **Complexity**: undefined
- **Purpose**: #!/usr/bin/env python3
"""
Final Invoice Processor - Complete Flow
1. Check unread emails
2. Process invoices with OpenAI Vision
3. Upload PDFs to Google Drive folders
4. Update Excel sheet with extra...

**Key Functions Found**:


**Code Analysis**:
```undefined
#!/usr/bin/env python3
"""
Final Invoice Processor - Complete Flow
1. Check unread emails
2. Process invoices with OpenAI Vision
3. Upload PDFs to Google Drive folders
4. Update Excel sheet with extracted data
"""

import imaplib
import email
import re
import os
from datetime import datetime, timedelta
import pandas as pd
from fuzzywuzzy import fuzz, process
from dotenv import load_dotenv
import PyPDF2
from google_drive_uploader import GoogleDriveUploader
from openai_vision_extractor import Open...
```

---

### streamlit_app.py
- **Language**: undefined
- **Size**: 7967 bytes
- **Lines**: 220
- **Complexity**: undefined
- **Purpose**: import io
import re
import time
import os
import base64
import traceback
from datetime import datetime
from contextlib import redirect_stdout

import streamlit as st


EXCEL_LINK = "https://drive.goog...

**Key Functions Found**:


**Code Analysis**:
```undefined
import io
import re
import time
import os
import base64
import traceback
from datetime import datetime
from contextlib import redirect_stdout

import streamlit as st


EXCEL_LINK = "https://drive.google.com/file/d/1Nb-K8ROUun1qI4QajNMTTlk6Pi03AlbT/view"
LOGO_PATH = "hummingbird_logo.png"  # place your logo image in project root with this name
DRIVE_FOLDERS = {
    "KUMAR": "https://drive.google.com/drive/folders/13srECQoBycz0IJIQjX8YW0K7RBkqbT4B",
    "LAKSHMI": "https://drive.google.com/drive/f...
```

---

### openai_vision_extractor.py
- **Language**: undefined
- **Size**: 10874 bytes
- **Lines**: 255
- **Complexity**: undefined
- **Purpose**: import os
import base64
import io
from openai import OpenAI
from pdf2image import convert_from_bytes
from PIL import Image
import PyPDF2

class OpenAIPropertyExtractor:
    def __init__(self):
       ...

**Key Functions Found**:


**Code Analysis**:
```undefined
import os
import base64
import io
from openai import OpenAI
from pdf2image import convert_from_bytes
from PIL import Image
import PyPDF2

class OpenAIPropertyExtractor:
    def __init__(self):
        self.client = None
        self.api_key = os.getenv('OPENAI_API_KEY')
        self.enabled = os.getenv('ENABLE_OPENAI_VISION', 'false').lower() == 'true'
        
        if self.enabled and self.api_key and self.api_key != 'your_openai_api_key_here':
            try:
                self.client = ...
```


---

## 🔧 FUNCTION DOCUMENTATION

### requirements.txt


### google_drive_uploader.py


### invoice_processor_final.py


### streamlit_app.py


### openai_vision_extractor.py


---

## 📦 DEPENDENCIES

### External Libraries
- **google-auth==2.23.4** - External dependency
- **google-auth-oauthlib==1.1.0** - External dependency
- **google-auth-httplib2==0.1.1** - External dependency
- **google-api-python-client==2.108.0** - External dependency
- **pandas==2.1.3** - External dependency
- **openpyxl==3.1.2** - External dependency
- **python-dateutil==2.8.2** - External dependency
- **beautifulsoup4==4.12.2** - External dependency
- **lxml==4.9.3** - External dependency
- **email-validator==2.1.0** - External dependency
- **fuzzywuzzy==0.18.0** - External dependency
- **python-levenshtein==0.21.1** - External dependency
- **python-dotenv==1.0.0** - External dependency
- **PyPDF2==3.0.1** - External dependency

### Frameworks Used


---

## 🚀 SETUP INSTRUCTIONS

### Prerequisites
- Python 3.8+ (if applicable)
- Node.js 14+ (if applicable)
- Git

### Installation Steps

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd Single File Test
   ```

2. **Install Dependencies**
   
   ```bash
   pip install -r requirements.txt
   ```
   

3. **Configuration**
   - Check for configuration files
   - Set up environment variables if needed
   - Configure database connections if applicable

4. **Running the Application**
   ```bash
   # Check for main entry points
   python main.py
   # or
   npm start
   # or
   node server.js
   ```

---

## 💻 DEVELOPMENT GUIDE

### How to Work with This Codebase

1. **Understanding the Structure**
   - Each file has a specific purpose
   - Dependencies are clearly defined
   - Follow the established patterns

2. **Adding New Features**
   - Follow existing code patterns
   - Maintain consistent naming conventions
   - Add proper error handling

3. **Testing**
   - Run existing tests
   - Add new tests for new features
   - Ensure all functionality works

4. **Code Organization**
   - Keep related functions together
   - Use clear variable names
   - Add comments for complex logic

---

## 🔒 SECURITY CONSIDERATIONS

### Important Security Aspects
- Input validation requirements
- Authentication mechanisms
- Data protection measures
- Error handling to prevent information leakage

### Best Practices
- Validate all inputs
- Use secure authentication
- Protect sensitive data
- Regular security updates

---

## ⚡ PERFORMANCE NOTES

### Optimization Opportunities
- Code efficiency improvements
- Memory usage optimization
- Database query optimization
- Caching strategies

### Performance Monitoring
- Monitor resource usage
- Track execution times
- Identify bottlenecks
- Regular performance reviews

---

## 🔧 MAINTENANCE GUIDE

### Regular Maintenance
- Update dependencies regularly
- Monitor for security vulnerabilities
- Review and refactor code
- Update documentation

### Troubleshooting
- Check logs for errors
- Verify all dependencies are installed
- Ensure proper permissions
- Check network connectivity if applicable

### Code Updates
- Follow version control best practices
- Test changes thoroughly
- Document all modifications
- Maintain backward compatibility

---

## 📝 ADDITIONAL NOTES

### Generated Documentation
- **Created**: 2025-10-15T12:56:03.017Z
- **Repository**: Single File Test
- **Analysis**: Complete codebase analysis
- **Coverage**: All files and functions documented

### Support
- Refer to this documentation for understanding the codebase
- Use the setup guide for installation
- Check the function documentation for API details
- Follow the development guide for contributions

---

*This documentation was automatically generated by the Code Crawler system.*

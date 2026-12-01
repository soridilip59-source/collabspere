# CollabSphere — Technical Requirements Document (TRD)

**Project Name:** CollabSphere  
**Version:** 1.0  
**Architecture:** MERN Stack + Gemini AI  
**Frontend:** React.js  
**Backend:** Node.js + Express.js  
**Database:** MongoDB Atlas  
**ODM:** Mongoose  
**AI:** Google Gemini API  

---

## 1. Technical Overview

CollabSphere will use a full-stack architecture based on React.js, Node.js, Express.js, and MongoDB.

The frontend communicates with the backend through REST APIs.

The backend handles authentication, business logic, database operations, file uploads, and Gemini AI requests.

MongoDB stores application data, while Gemini provides AI-powered functionalities.

---

## 2. Technology Stack

### Frontend

| Technology      | Purpose               |
| --------------- | --------------------- |
| HTML5           | Application structure |
| CSS3            | Styling               |
| JavaScript ES6+ | Application logic     |
| React.js        | UI development        |
| React Router    | Client-side routing   |
| Axios           | HTTP requests         |
| Tailwind CSS    | Responsive styling    |
| Markdown Editor | Markdown note editing |

### Backend

| Technology   | Purpose                    |
| ------------ | -------------------------- |
| Node.js      | JavaScript runtime         |
| Express.js   | REST API development       |
| Mongoose     | MongoDB integration        |
| bcrypt       | Password hashing           |
| jsonwebtoken | Authentication             |
| Multer       | File upload handling       |
| dotenv       | Environment variables      |
| CORS         | Cross-origin communication |

### AI Integration

| Technology        | Purpose                        |
| ----------------- | ------------------------------ |
| Google Gemini API | AI assistance                  |
| Google AI Studio  | API testing and key generation |

### Database and Storage

| Technology    | Purpose                |
| ------------- | ---------------------- |
| MongoDB Atlas | Cloud database         |
| Cloudinary    | File and image storage |

### Deployment

| Component    | Platform      |
| ------------ | ------------- |
| Frontend     | Vercel        |
| Backend      | Render        |
| Database     | MongoDB Atlas |
| File Storage | Cloudinary    |

---

## 3. System Architecture

### 3.1 High-Level Architecture

- `React Frontend → Express Backend → MongoDB Database`
- `React Frontend → Express Backend → Gemini API`
- `React Frontend → Express Backend → Cloudinary`

### 3.2 Architecture Responsibilities

**Frontend**

- Render UI.
- Handle user interactions.
- Manage application state.
- Send API requests.
- Display API responses.
- Manage authentication state.

**Backend**

- Authenticate users.
- Validate requests.
- Apply authorization rules.
- Execute business logic.
- Communicate with MongoDB.
- Communicate with Gemini.
- Handle file uploads.

**Database**

- Store user information.
- Store project information.
- Store project membership.
- Store Markdown notes.
- Store file metadata.
- Store activity records.

**Gemini AI**

- Explain code.
- Explain Markdown notes.
- Suggest note improvements.
- Generate documentation.
- Generate README content.

---

## 4. Project Folder Structure

```text
collabsphere/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── ProjectCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ProjectDetails.jsx
│   │   │   ├── Notes.jsx
│   │   │   ├── Files.jsx
│   │   │   └── PublicProject.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── projectService.js
│   │   │   └── geminiService.js
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── server/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   ├── noteController.js
│   │   ├── fileController.js
│   │   ├── geminiController.js
│   │   └── activityController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── uploadMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   ├── Note.js
│   │   ├── File.js
│   │   └── Activity.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── noteRoutes.js
│   │   ├── fileRoutes.js
│   │   ├── geminiRoutes.js
│   │   └── activityRoutes.js
│   │
│   ├── utils/
│   │   └── generateToken.js
│   │
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 5. Database Design

MongoDB will contain the following collections.

### 5.1 Users Collection

```json
{
  "_id": "ObjectId",
  "name": "String",
  "email": "String",
  "password": "String",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

Requirements:

- Email must be unique.
- Password must be stored as a bcrypt hash.
- Password must never be returned in API responses.

### 5.2 Projects Collection

```json
{
  "_id": "ObjectId",
  "name": "String",
  "description": "String",
  "scope": "String",
  "owner": "ObjectId",
  "members": [
    {
      "user": "ObjectId",
      "role": "String"
    }
  ],
  "isPublic": "Boolean",
  "shareToken": "String",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

Requirements:

- Every project must have an owner.
- Members must reference registered users.
- Project access must be checked through membership.
- Public sharing must use a unique token.

### 5.3 Notes Collection

```json
{
  "_id": "ObjectId",
  "project": "ObjectId",
  "title": "String",
  "content": "String",
  "createdBy": "ObjectId",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

Requirements:

- Every note belongs to a project.
- Only authorized project members can access private notes.
- Note changes must update `updatedAt`.

### 5.4 Files Collection

```json
{
  "_id": "ObjectId",
  "project": "ObjectId",
  "originalName": "String",
  "fileUrl": "String",
  "fileType": "String",
  "fileSize": "Number",
  "uploadedBy": "ObjectId",
  "createdAt": "Date"
}
```

Requirements:

- Store file metadata in MongoDB.
- Store actual file content in Cloudinary.
- Validate file type and file size.
- Only authorized users can access private project files.

### 5.5 Activities Collection

```json
{
  "_id": "ObjectId",
  "project": "ObjectId",
  "user": "ObjectId",
  "action": "String",
  "targetType": "String",
  "targetId": "ObjectId",
  "createdAt": "Date"
}
```

Example activities:

- `NOTE_CREATED`
- `NOTE_UPDATED`
- `NOTE_DELETED`
- `FILE_UPLOADED`
- `FILE_DELETED`

This collection will support contribution analytics.

---

## 6. API Design

Base URL:

```text
/api
```

### 6.1 Authentication APIs

| Method | Endpoint       | Description        |
| ------ | -------------- | ------------------ |
| POST   | /auth/register | Register user      |
| POST   | /auth/login    | Login user         |
| GET    | /auth/me       | Get logged-in user |

### 6.2 Project APIs

| Method | Endpoint                      | Description         |
| ------ | ----------------------------- | ------------------- |
| POST   | /projects                     | Create project      |
| GET    | /projects                     | Get user's projects |
| GET    | /projects/:id                 | Get project details |
| PUT    | /projects/:id                 | Update project      |
| DELETE | /projects/:id                 | Delete project      |
| POST   | /projects/:id/members         | Add project member  |
| DELETE | /projects/:id/members/:userId | Remove member       |

### 6.3 Notes APIs

| Method | Endpoint            | Description       |
| ------ | ------------------- | ----------------- |
| POST   | /projects/:id/notes | Create note       |
| GET    | /projects/:id/notes | Get project notes |
| GET    | /notes/:id          | Get note          |
| PUT    | /notes/:id          | Update note       |
| DELETE | /notes/:id          | Delete note       |

### 6.4 File APIs

| Method | Endpoint            | Description       |
| ------ | ------------------- | ----------------- |
| POST   | /projects/:id/files | Upload file       |
| GET    | /projects/:id/files | Get project files |
| DELETE | /files/:id          | Delete file       |

### 6.5 Gemini AI APIs

| Method | Endpoint        | Description                 |
| ------ | --------------- | --------------------------- |
| POST   | /gemini/explain | Explain code or notes       |
| POST   | /gemini/improve | Suggest note improvements   |
| POST   | /gemini/docs    | Generate code documentation |
| POST   | /gemini/readme  | Generate README             |

### 6.6 Analytics APIs

| Method | Endpoint                 | Description            |
| ------ | ------------------------ | ---------------------- |
| GET    | /projects/:id/analytics  | Get project analytics  |
| GET    | /projects/:id/activities | Get project activities |

### 6.7 Public Sharing APIs

| Method | Endpoint                | Description            |
| ------ | ----------------------- | ---------------------- |
| POST   | /projects/:id/share     | Enable public sharing  |
| DELETE | /projects/:id/share     | Disable public sharing |
| GET    | /public/projects/:token | Get public project     |

---

## 7. Authentication and Authorization

### 7.1 Registration Flow

1. User submits name, email, and password.
2. Frontend sends registration request.
3. Backend validates the input.
4. Backend checks whether email already exists.
5. Password is hashed using bcrypt.
6. User data is saved in MongoDB.
7. Backend returns a successful response.

### 7.2 Login Flow

1. User enters email and password.
2. Backend finds the user by email.
3. bcrypt compares the entered password with the stored hash.
4. JWT is generated after successful authentication.
5. Frontend receives the authentication response.
6. Protected requests include the authentication token.

### 7.3 Authentication Middleware

The middleware will:

- Read the JWT from the `Authorization` header (or HTTP-only cookie).
- Verify the token.
- Identify the authenticated user.
- Attach user information to the request.
- Reject unauthorized requests.

### 7.4 Authorization

- **Authentication** answers: *Who are you?*
- **Authorization** answers: *What are you allowed to do?*

Project permissions:

- **Owner:** Manage project, members, sharing, and resources.
- **Member:** Access and collaborate on project resources.
- **Public visitor:** Read publicly shared information only.

---

## 8. Gemini AI Integration

### 8.1 AI Request Flow

1. User selects code or note content.
2. Frontend sends a `POST` request to the backend.
3. Backend validates the content.
4. Backend constructs an appropriate AI prompt.
5. Backend sends the prompt to Gemini.
6. Gemini processes the request.
7. Backend receives the generated response.
8. Backend returns the result to the frontend.
9. Frontend displays the AI response.

### 8.2 Prompt Examples

**Code Explanation**

```text
Explain the following JavaScript code
in simple language.

Break down:
1. Purpose
2. Logic
3. Important functions
4. Execution flow
```

**Documentation Generation**

```text
Generate technical documentation
for the following source code.

Include:
1. Overview
2. Functions
3. Parameters
4. Return values
5. Usage examples
```

**README Generation**

```text
Create a professional README.md
using the following project information:

Project Name: [Name]
Description: [Description]
Features: [Features]
Technologies: [Tech Stack]

Include installation instructions,
usage, and project structure.
```

### 8.3 AI Error Handling

The backend must handle:

- Invalid requests.
- Missing API keys.
- Gemini API failures.
- Rate limits.
- Network timeouts.
- Empty AI responses.

The Gemini API key must remain on the backend and must never be exposed in frontend code.

---

## 9. File Upload System

### Upload Workflow

1. User selects a file.
2. Frontend sends a `multipart/form-data` request.
3. Authentication middleware verifies the user.
4. Project membership is checked.
5. Multer processes the uploaded file.
6. Backend validates file type and size.
7. File is uploaded to Cloudinary.
8. File metadata is saved in MongoDB.
9. Backend returns the file information.

### Initial Supported Formats

- JavaScript (`.js`)
- Python (`.py`)
- HTML (`.html`)
- CSS (`.css`)
- JSON (`.json`)
- Markdown (`.md`)
- Images (`.png`, `.jpg`, `.jpeg`)

The application should use configurable upload limits and reject unsupported or unsafe files.

---

## 10. Contribution Analytics

Activity records will be generated when users create or delete notes and upload or delete files.

The analytics controller will aggregate these records using MongoDB aggregation pipelines.

Example metrics:

```json
{
  "totalNotes": 15,
  "totalFiles": 10,
  "members": [
    {
      "name": "Dilip",
      "notesCreated": 5,
      "filesUploaded": 3
    }
  ]
}
```

The dashboard will display these statistics using charts or summary cards.

---

## 11. Public Project Sharing

### Workflow

1. Project owner enables public sharing.
2. Backend generates a unique random share token.
3. Token is saved in the project document.
4. Backend returns a public URL.
5. Visitors open the public URL.
6. Backend checks whether sharing is enabled.
7. Backend returns read-only project information.

Example:

```text
https://collabsphere.com/public/project/UNIQUE_TOKEN
```

Public visitors must not receive private member information, internal activity details, or private files.

---

## 12. Environment Variables

Backend `.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
GEMINI_API_KEY=your_gemini_api_key

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

CLIENT_URL=http://localhost:5173
```

Frontend `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Important:

- Never commit `.env` files to GitHub.
- Never expose JWT secrets.
- Never expose Gemini or Cloudinary secret keys in frontend code.

---

## 13. Error Handling

Use centralized Express error-handling middleware.

Standard error response format:

```json
{
  "success": false,
  "message": "Something went wrong"
}
```

Successful response format:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Expected HTTP status codes:

| Status | Meaning               |
| ------ | --------------------- |
| 200    | Successful request    |
| 201    | Resource created      |
| 400    | Invalid request       |
| 401    | Unauthorized          |
| 403    | Forbidden             |
| 404    | Resource not found    |
| 409    | Conflict              |
| 413    | File too large        |
| 429    | Rate limit exceeded   |
| 500    | Internal server error |

---

## 14. Security Requirements

1. Hash passwords using bcrypt.
2. Use secure JWT verification.
3. Validate all incoming requests.
4. Restrict project access using membership checks.
5. Protect sensitive environment variables.
6. Restrict file extensions, MIME types, and sizes.
7. Avoid exposing database errors to clients.
8. Apply rate limiting to authentication and AI endpoints.
9. Configure CORS for trusted frontend origins.
10. Prevent unauthorized public and private resource access.
11. Use HTTPS in production.
12. Apply safe Markdown rendering to prevent stored XSS.

---

## 15. Testing Requirements

### Authentication Testing

- Register with valid details.
- Register with an existing email.
- Login with correct credentials.
- Login with incorrect credentials.
- Access protected routes without JWT.

### Project Testing

- Create a project.
- Update a project.
- Delete a project.
- Invite a registered user.
- Access a project without membership.

### Notes Testing

- Create a note.
- Edit a note.
- Delete a note.
- Retrieve project notes.

### Gemini Testing

- Explain code.
- Explain notes.
- Suggest improvements.
- Generate README.
- Test invalid requests and API failures.

### File Testing

- Upload supported files.
- Reject unsupported files.
- Reject oversized files.
- Preview images and text files.
- Delete uploaded files.

### Analytics Testing

- Verify note counts.
- Verify file counts.
- Verify member-level contributions.

### Public Sharing Testing

- Access a valid public link.
- Disable sharing.
- Verify disabled links cannot access the project.
- Verify public visitors cannot modify data.

---

## 16. Deployment Architecture

### Frontend

Deploy React application on Vercel.

### Backend

Deploy Express application on Render.

### Database

Use MongoDB Atlas for cloud database hosting.

### File Storage

Use Cloudinary for uploaded files and images.

### Deployment Workflow

1. Push code to GitHub.
2. Connect GitHub repository to Vercel and Render.
3. Configure environment variables.
4. Configure frontend API URL.
5. Configure backend CORS.
6. Deploy frontend and backend.
7. Connect MongoDB Atlas.
8. Test production APIs and AI functionality.

---

## 17. Definition of Done

The project is ready for final submission when:

- Frontend and backend communicate successfully.
- MongoDB connection works in production.
- Authentication and authorization work correctly.
- All major CRUD operations work.
- Project collaboration works.
- Markdown notes are functional.
- Gemini integration works.
- File uploads and previews work.
- Contribution analytics display correct information.
- Public sharing works securely.
- Error handling is implemented.
- Application is deployed.
- README and project documentation are complete.
- Final project walkthrough and minimum seven concept videos are recorded.

---

## 18. Recommended Development Sequence

1. **Phase 1 – Project Setup:** React + Vite, Express, MongoDB connection, folder structure.
2. **Phase 2 – Authentication:** Register, login, bcrypt, JWT, protected routes.
3. **Phase 3 – Project Management:** Create projects, update projects, invite members, permissions.
4. **Phase 4 – Markdown Notes:** Notes CRUD, Markdown editor, preview.
5. **Phase 5 – Gemini AI:** Code explanation, note improvements, documentation, README.
6. **Phase 6 – File Management:** Multer, Cloudinary, uploads, previews, downloads.
7. **Phase 7 – Analytics and Sharing:** Activity tracking, contribution dashboard, public links.
8. **Phase 8 – Testing and Deployment:** Security, testing, GitHub, Vercel, Render, MongoDB Atlas.

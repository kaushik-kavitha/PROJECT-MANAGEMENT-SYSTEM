PROJECT MANAGEMENT SYSTEM

A professional, secure, and intuitive platform for managing projects, tasks, and team access. This system was designed with a focus on security-first architecture and seamless team collaboration.

KEY FEATURES

Ironclad Security: Custom-built Role-Based Access Control (RBAC) ensures that your data is only visible to those who need it.
Smart Task Management: Create, assign, and track tasks with ease.
AI-Powered Insights: Integrated AI tools to generate task descriptions and summarize project progress.
User-Centric Design: A clean, modern interface that stays out of your way and lets you focus on work.
Real-time Updates: Scalable backend powered by Node.js and MongoDB.

TECHNOLOGY STACK

Frontend: React 18 with TypeScript
Styling: Tailwind CSS and Shadcn UI
Backend: Node.js (Express)
Database: MongoDB Atlas
Security: JWT (JSON Web Tokens) and Bcrypt Hashing

GETTING STARTED

Setting up the system locally is straightforward. Follow these steps to get a development environment running:

1. Installation
First, install the necessary dependencies for both the frontend and backend:

frontend dependencies: npm install
backend dependencies: cd server && npm install

2. Configuration
Create a .env file in the server directory (you can use .env.example as a template) and add your MongoDB connection string:

MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_secret_key

3. Initialize Data
To populate the system with a professional dataset, run the seed script:

npm run seed

4. Launch
Open two terminals to run the servers concurrently:
Backend: cd server && npm run dev
Frontend: npm run dev (from the project root)

SECURITY ARCHITECTURE

The core of this system is its Zero-Trust Access Model. We don't just verify who you are; we verify what you can see on every single request.

The Access Flow
Authentication: When you log in, the system generates a secure, encrypted token (JWT). This token is your digital badge.
Verification: On every request, the backend re-validates this token against the database to ensure your credentials are still valid.
Authorization: Our specialized security middleware checks your role (Admin vs. Member) and your specific project assignments before returning a single byte of data.

Permissions Overview
Admins: Full visibility and management rights across the entire organization.
Members: Focused access to projects they are explicitly assigned to. No unauthorized guessing of project IDs in the URL is permitted—the system will block it instantly.

PROJECT STRUCTURE

src: The React application, organized by feature-rich pages and reusable components.
server: The Express API, featuring a robust modular controller and middleware architecture.
server/models: Database schemas defining the data integrity rules.
server/middleware: The security gates that protect every API endpoint.

DEFAULT CREDENTIALS

For testing purposes, you can use the following pre-configured accounts:

Administrator: admin@example.com Password: admin123
Team Member: member1@example.com Password: member123

Developed with a focus on security, scalability, and ease of use.

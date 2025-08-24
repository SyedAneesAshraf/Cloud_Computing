<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# ChronoLeap Development Instructions

This is a cloud-native data science platform that implements Git-like version control for datasets.

## Architecture
- Frontend: React 18 + TypeScript + Tailwind CSS
- Backend: Node.js + Express + TypeScript
- Database: PostgreSQL + Redis + S3
- Real-time: WebSockets for collaboration
- Authentication: JWT with refresh tokens

## Key Features
- Immutable dataset versioning with SHA-256 hashing
- Git-like commit history and branching
- Real-time collaboration with operational transformation
- Data transformation engine (filter, sort, compute columns)
- Time-travel interface with timeline visualization

## Code Standards
- Use TypeScript throughout
- Implement proper error handling with custom error classes
- Add comprehensive logging with structured format
- Follow SOLID principles and clean architecture
- Use async/await for all asynchronous operations
- Include JSDoc comments for all functions
- Implement proper validation using Zod

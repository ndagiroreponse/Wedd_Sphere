# 💍 Wedding Vendor Marketplace

## 🎉 Project Overview

A comprehensive web platform connecting couples with wedding vendors, simplifying wedding planning through an intuitive, feature-rich marketplace.

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: Next-Auth
- **Database**: MongoDB
- **ORM**: Prisma
- **State Management**: Redux Toolkit

## ✨ Key Features

- 🏰 Vendor Directory
- 📅 Booking System
- 🔍 Advanced Search & Filtering
- 👥 User Dashboards
- 💬 Review & Rating System
- 📝 Blog & Inspiration Section

## 🛠 Prerequisites

- Node.js (v18+)
- npm or yarn
- MongoDB Atlas account

## 📦 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/EmmanuelSHYIRAMBERE/wedding-vendor-marketplace.git
cd wedding-vendor-marketplace
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory:

```
DATABASE_URL="your_mongodb_connection_string"
NEXTAUTH_SECRET="your_nextauth_secret"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Initialize Prisma

```bash
npx prisma generate
npx prisma db push
```

### 5. Run Development Server

```bash
npm run dev
```

## 🧪 Running Tests

```bash
npm run test
```

## 🚀 Deployment

Recommended platforms:

- Vercel
- Netlify
- DigitalOcean App Platform

## 📄 License

[Choose an appropriate license]

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 👥 Authors

- Emmanuel SHYIRAMBER - _Initial work_

## 📧 Contact

Emmanuel SHYIRAMBER - [Your Email]

## 🙏 Acknowledgments

- Next.js Community
- Tailwind CSS
- Prisma
- MongoDB

```

2. .gitignore Content:
<antArtifact identifier="gitignore-content" type="text/markdown" title="Project .gitignore">
# Dependency directories
node_modules/
.pnp/
.pnp.js

# Next.js
/.next/
/out/

# Production
/build

# Env files
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# IDEs and editors
.idea/
.vscode/
*.swp
*.swo
.DS_Store

# Testing
/coverage
*.lcov

# Prisma
prisma/migrations/

# Optional npm cache directory
.npm

# Optional eslint cache
.eslintcache

# Optional REPL history
.node_repl_history

# Output of 'npm pack'
*.tgz

# Yarn Integrity file
.yarn-integrity

# dotenv environment variables file
.env.local

# TypeScript v1 declaration files
typings/

# TypeScript cache
*.tsbuildinfo

# Optional stylelint cache
.stylelintcache

# Temporary files
tmp/
temp/
```

3. Initial Project Setup Script:
   <antArtifact identifier="setup-script" type="application/vnd.ant.code" language="bash" title="Project Setup Script">
   #!/bin/bash

# Project Initialization Script

# Create project directory

mkdir -p wedding-vendor-marketplace
cd wedding-vendor-marketplace

# Initialize Next.js project

npx create-next-app@latest . <<EOF
y
y
y
y
y
n
EOF

# Install additional dependencies

npm install \
 @prisma/client \
 next-auth \
 @reduxjs/toolkit \
 react-redux \
 zod \
 @hookform/resolvers \
 react-hook-form \
 mongodb

# Install dev dependencies

npm install -D \
 prisma \
 typescript \
 @types/react \
 @types/node \
 eslint \
 tailwindcss \
 postcss \
 autoprefixer

# Initialize Prisma

npx prisma init --datasource-provider mongodb

# Initialize Tailwind CSS

npx tailwindcss init -p

# Create initial project structure

mkdir -p src/{app,components,lib,hooks,context,styles,types}

# Display completion message

echo "Wedding Vendor Marketplace project setup complete!"
echo "Next steps:"
echo "1. Configure .env file"
echo "2. Set up Prisma schema"
echo "3. Run 'npm run dev' to start development server"

````

Optional GitHub CLI Repository Creation Command:
```bash
gh repo create wedding-vendor-marketplace \
  --public \
  --description "Wedding Vendor Marketplace - Connecting Couples with Wedding Vendors" \
  --homepage "https://github.com/EmmanuelSHYIRAMBERE/wedding-vendor-marketplace" \
  --add-readme
````

Recommended Next Steps:

1. Create the repository on GitHub
2. Copy the README.md content
3. Copy the .gitignore content
4. Run the setup script
5. Initialize git repository
6. Make initial commit and push

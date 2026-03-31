# Farmers Online Market

This is the backend implementation for the Farmers Online Market, a platform directly connecting farmers with buyers.

## Prerequisites

### 1. Install Node.js
You currently do not have Node.js installed on your system.
Download and install it from [https://nodejs.org](https://nodejs.org/). Allow it to add Node to your PATH during installation.

### 2. Install MySQL
You need a MySQL database running. Download and install MySQL Server from [https://dev.mysql.com/downloads/mysql/](https://dev.mysql.com/downloads/mysql/).

---

## Setup Instructions

### 1. Database Setup
1. Open your MySQL command line client or a tool like MySQL Workbench.
2. Run the provided `schema.sql` script to create the database and tables.

### 2. Environment Variables
1. Open the `.env` file and update `DB_PASSWORD` and `DB_USER` to match your MySQL setup.
2. You may also change the `JWT_SECRET`.

### 3. Install Dependencies
Open your Command Prompt or PowerShell, navigate to this project directory, and run:
```bash
npm install
```

### 4. Run the Server
Once dependencies are installed, start the server:
```bash
npm start
```

For development mode (auto-restarts on changes):
```bash
npm run dev
```

The server will start at `http://localhost:5000`. 

Your existing HTML files have been moved to the `public/` directory and will be served automatically when you visit `http://localhost:5000` in your browser.

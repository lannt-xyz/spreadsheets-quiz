# Instructions for Spreadsheets Quiz

## Overview
This project is a React-based vocabulary quiz that fetches data from a CSV file. It allows users to practice English vocabulary by presenting words and allowing them to test their knowledge through flashcards or multiple-choice quizzes.

## Prerequisites
- Node.js and npm installed on your machine.

## Setup Instructions

1. **Install dependencies**:
   Navigate to the project root and run:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   The application requires a `CSV_URL` to fetch the vocabulary data. Create a `.env` file in the root directory and add the following line:
   ```env
   CSV_URL=https://your-link-to-csv-file.csv
   ```
   *Replace the URL with the actual link to your hosted CSV file.*

3. **Run the development server**:
   Start the application in development mode:
  ```bash
  npm run dev
  ```
  The application will typically be available at `http://localhost:5173`.

## CSV Format Requirements
The CSV file must be comma-separated and follow this structure (the first row is a header):
```csv
english,vietnamese
apple,táo
banana,chuối
cherry,anh đào
```

## Building for Production
To create a production-ready build:
```bash
npm run build
```
The production files will be generated in the `dist/` directory.

## Available Scripts
- `npm run dev`: Starts the Vite development server.
- `npm run build`: Builds the application for production.
- `npm run preview`: Locally previews the production build.
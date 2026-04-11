# 📖 Project Documentation: English Learning Web App

## 🌟 Overview
A lightweight, high-performance web application designed to help users master English vocabulary through interactive flashcards and quiz modes. The app leverages Google Sheets (via CSV/Web) as a lightweight CMS, allowing educators to update vocabulary lists without touching the codebase.

**Key Features:**
- 📇 **Flashcard Mode:** Interactive study mode with flip animations.
- 📝 **Quiz Mode:** Multiple-choice testing to reinforce memory.

- 📊 **Dynamic Content:** Vocabulary is fetched dynamically from Google Sheets/CSV.
- ⚡ **Performance:** Built with Vite for near-instant load times.
- 🎨 **Responsive Design:** Fully optimized for mobile and desktop using Tailwind CSS.

---

## 🚀 Tech Stack
| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | [React.js](https(reactjs.org)) | UI component architecture |
| **Build Tool** | [Vite](https://vitejs.dev/) | Ultra-fast development and bundling |
| **Styling** | [Tailwind CSS](httpshttps://tailwindcss.com/) | Utility-first, responsive styling |
| **Data Source** | Google Sheets (CSV) | Lightweight, user-friendly CMS |
| **Animations** | CSS Transitions / Framer Motion | Smooth card flip and transition effects |

---

## 📁 Project Structure
```text
src/
├── assets/          # Static images, icons, and fonts
├── components/      # Reusable UI components
│   ├── Flashcard.jsx   # The interactive card component
│   ├── Quiz.jsx        # Quiz logic and question rendering
│ 	├── Navbar.jsx      # Navigation component
│   └── VocabularyList.jsx # List view of all words
├── data/            # Logic for fetching/parsing CSV data
│   └── useVocabulary.js # Custom hook for data fetching
├── hooks/           # Custom React hooks (e.g., useQuizLogic)
├── styles/          # Global CSS and Tailwind configuration
├── App.jsx          # Main application entry point & routing
└── main.jsx         # Vite entry point
├── index.html       # HTML template
└── tailwind.config.js # Tailwind configuration
```

---

## 🛠️ Getting Started

### Prerequisites
- **Node.js** (v18.0.0 or higher)
- **npm** or **yarn**

### Installation
1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd english-learning-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```
   *The app will be available at `http://localhost:5173`*

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## 📝 Data Management (The "CMS")
The app consumes data from a Google Sheet. To update the vocabulary:
1. Open your **Google Sheet**.
2. Ensure columns are formatted as: `Word`, `Definition`, `Example`.
3. Go to **File > Share > Publish to web**.
4. Select **Comma-separated values (.csv)**.
5. Copy the generated URL and update the `DATA_SOURCE_URL` in the `src/data/useVocabulary.js` file.

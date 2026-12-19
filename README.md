# WellnessAI – AI-Powered Health, Fitness & Wellness Assistant

WellnessAI is a web-based health and wellness tracking application designed to help users build healthier daily habits through personalized activity tracking, wellness analysis, and recommendations.

The application allows users to monitor hydration, manage workout plans, record daily nutrition, track sleep, and view a wellness score based on their recorded activities.

## Project Overview

WellnessAI aims to make everyday wellness management easier by bringing multiple health and lifestyle tracking features together in one application.

The project focuses on preventive healthcare, healthy lifestyle awareness, and supporting users in maintaining consistent wellness habits.

## Key Features

### 1. User Authentication
- User registration and login.
- Secure password hashing.
- Token-based authentication.
- User-specific data access.

### 2. Hydration Tracker
- Track daily water intake.
- Add water intake one glass at a time.
- View daily hydration progress.
- Reset daily water intake.

### 3. Workout Planner
- Create and manage workout plans.
- Record workout details and duration.
- Track planned and completed workouts.
- View saved workout activities.

### 4. Nutrition Tracker
- Record daily food intake.
- Categorize meals such as breakfast, lunch, dinner, and snacks.
- Store food details and calorie information.
- View daily food entries.

### 5. Sleep Tracker
- Record bedtime and wake-up time.
- Track sleep duration and quality.
- Maintain sleep records.

### 6. Wellness Score Analysis
- Calculate a daily wellness score using recorded activities.
- Analyze hydration, workouts, nutrition, and sleep.
- Display a breakdown of wellness activities.

### 7. Personalized Recommendations
- Generate recommendations based on recorded wellness activities.
- Identify areas that may need improvement.
- Provide actionable suggestions for healthier habits.

**Note:** The current recommendation feature uses a rule-based recommendation engine. External AI model integration is part of the potential future enhancement.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, bcrypt |
| API Testing | Thunder Client |
| Development Tools | Visual Studio Code, Git, GitHub |

## System Architecture

The application follows a client-server architecture.

1. The React frontend provides the user interface.
2. The Express.js backend handles API requests and application logic.
3. MongoDB Atlas stores user accounts and wellness records.
4. JWT authentication protects user-specific routes.
5. The wellness analysis and recommendation modules process recorded activity data.

## Project Structure

```text
WellnessAI/
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── recommendationController.js
│   │   └── wellnessController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── .env
│   └── server.js
│
├── README.md
└── .gitignore
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Git
- Visual Studio Code

### 1. Clone the repository

```bash
git clone https://github.com/Pratheeksha223/Wellness-AI.git
cd Wellness-AI
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret_key
```

Replace the placeholder values with your own credentials. Never commit the `.env` file to GitHub.

### 5. Start the backend

From the `server` directory:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 6. Start the frontend

From the `client` directory:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## Future Enhancements

- Integration with an external AI model such as IBM Granite.
- Weekly and monthly wellness progress visualizations.
- Responsive design improvements for mobile devices.
- User profile and personalized settings.
- Hydration and sleep reminders.
- More advanced personalized wellness insights.

## SDG Alignment

**United Nations Sustainable Development Goal 3 – Good Health and Well-Being**

WellnessAI supports SDG 3 by encouraging preventive healthcare awareness, healthy lifestyle choices, and consistent monitoring of everyday wellness activities.

## Original Project Documentation

The repository also contains the original project materials:

- **PPT:** Project presentation.
- **Report:** Project documentation.
- **Diagrams:** System architecture and workflow diagrams.
- **Prototype:** Initial application prototype and design materials.

## Author

**Pratheeksha N**

Project: WellnessAI – AI-Powered Health, Fitness & Wellness Assistant

Internship: 1M1B AI for Sustainability Virtual Internship 2026

---

*WellnessAI – Your journey towards healthier habits.*


import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000";

function getToday() {
  const date = new Date();
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function App() {
  // Authentication
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Dashboard
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Feature data
  const [water, setWater] = useState(0);
  const [workouts, setWorkouts] = useState([]);
  const [foods, setFoods] = useState([]);
  const [sleepRecords, setSleepRecords] = useState([]);
  const [wellness, setWellness] = useState({
    score: 0,
    breakdown: {
      hydration: 0,
      sleep: 0,
      workouts: 0,
      nutrition: 0
    }
  });

  // Workout form
  const [workoutTitle, setWorkoutTitle] = useState("");
  const [workoutCategory, setWorkoutCategory] = useState("General");
  const [workoutDuration, setWorkoutDuration] = useState(30);

  // Nutrition form
  const [foodName, setFoodName] = useState("");
  const [mealType, setMealType] = useState("Breakfast");
  const [calories, setCalories] = useState("");

  // Sleep form
  const [bedtime, setBedtime] = useState("22:00");
  const [wakeupTime, setWakeupTime] = useState("06:00");
  const [sleepDuration, setSleepDuration] = useState(8);
  const [sleepQuality, setSleepQuality] = useState("Good");

  const [recommendations, setRecommendations] = useState([]);
  const [recommendationLoading, setRecommendationLoading] = useState(false);

  const today = getToday();

  // Common API request function
  const apiRequest = async (path, options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 401) {
      logout();
      throw new Error("Session expired. Please log in again.");
    }

    if (!response.ok) {
      throw new Error(data.message || "Request failed.");
    }

    return data;
  };
  // recommendataions
  const loadRecommendations = async () => {
  setRecommendationLoading(true);
  setError("");

  try {
    const data = await apiRequest(
      `/api/recommendations/daily?date=${today}`
    );

    setRecommendations(data.recommendations || []);
  } catch (err) {
    setError(err.message);
  } finally {
    setRecommendationLoading(false);
  }
};

  // Check backend connection
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch(`${API_URL}/`);
        if (!response.ok) throw new Error("Backend unavailable");

        const data = await response.json();
        setBackendStatus(
          data.database === "Connected" ? "Connected" : "Database issue"
        );
      } catch {
        setBackendStatus("Disconnected");
      }
    };

    checkBackend();
  }, []);

  useEffect(() => {
    if (token && activeTab === "AI Recommendations") {
      loadRecommendations();
    }
  }, [token, activeTab]);

  // Load all dashboard information after login
  useEffect(() => {
    if (!token) return;

    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const [hydrationData, workoutData, nutritionData, sleepData, scoreData] =
          await Promise.all([
            apiRequest(`/api/hydration?date=${today}`),
            apiRequest("/api/workouts"),
            apiRequest(`/api/nutrition?date=${today}`),
            apiRequest("/api/sleep"),
            apiRequest(`/api/wellness/daily?date=${today}`)
          ]);

        setWater(hydrationData.glasses ?? hydrationData.hydration?.glasses ?? 0);

        setWorkouts(
          Array.isArray(workoutData)
            ? workoutData
            : workoutData.workouts || []
        );

        const nutrition =
          nutritionData.nutrition || nutritionData;

        setFoods(
          Array.isArray(nutrition)
            ? nutrition
            : nutrition.foods || []
        );

        setSleepRecords(
          Array.isArray(sleepData)
            ? sleepData
            : sleepData.records || sleepData.sleepRecords || []
        );

        setWellness(scoreData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [token]);

  // Register and login
  const handleAuth = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (isRegister) {
        const registerResponse = await fetch(`${API_URL}/api/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password })
        });

        const registerData = await registerResponse.json();

        if (!registerResponse.ok) {
          throw new Error(registerData.message || "Registration failed.");
        }
      }

      const loginResponse = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        throw new Error(loginData.message || "Login failed.");
      }

      if (!loginData.token) {
        throw new Error("Login did not return a token.");
      }

      localStorage.setItem("token", loginData.token);
      localStorage.setItem("user", JSON.stringify(loginData.user));

      setToken(loginData.token);
      setUser(loginData.user);
      setPassword("");
      setSuccess("Welcome to WellnessAI!");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
    setWater(0);
    setWorkouts([]);
    setFoods([]);
    setSleepRecords([]);
    setWellness({
      score: 0,
      breakdown: {
        hydration: 0,
        sleep: 0,
        workouts: 0,
        nutrition: 0
      }
    });
    setActiveTab("Dashboard");
    setError("");
    setSuccess("");
  };

  // Refresh wellness score
  const refreshWellness = async () => {
    const data = await apiRequest(`/api/wellness/daily?date=${today}`);
    setWellness(data);
  };

  // Hydration: add one glass
  const addWater = async () => {
    if (water >= 8 || saving) return;

    setSaving(true);
    setError("");

    try {
      const data = await apiRequest("/api/hydration", {
        method: "POST",
        body: JSON.stringify({ date: today })
      });

      setWater(data.glasses ?? data.hydration?.glasses ?? water + 1);
      await refreshWellness();
      setSuccess("Water intake updated!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Hydration: reset
  const resetWater = async () => {
    setSaving(true);
    setError("");

    try {
      const data = await apiRequest("/api/hydration/reset", {
        method: "PUT",
        body: JSON.stringify({ date: today })
      });

      setWater(data.glasses ?? data.hydration?.glasses ?? 0);
      await refreshWellness();
      setSuccess("Water intake reset.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Add workout
  const addWorkout = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const data = await apiRequest("/api/workouts", {
        method: "POST",
        body: JSON.stringify({
          title: workoutTitle,
          category: workoutCategory,
          duration: Number(workoutDuration),
          scheduledDate: today,
          description: "Workout added from WellnessAI"
        })
      });

      const newWorkout = data.workout || data;
      setWorkouts((previous) => [...previous, newWorkout]);
      setWorkoutTitle("");
      await refreshWellness();
      setSuccess("Workout added successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Mark workout as completed
  const completeWorkout = async (id) => {
    setSaving(true);
    setError("");

    try {
      const data = await apiRequest(`/api/workouts/${id}/complete`, {
        method: "PUT"
      });

      setWorkouts((previous) =>
        previous.map((item) =>
          item._id === id ? (data.workout || data) : item
        )
      );

      await refreshWellness();
      setSuccess("Workout marked as completed!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Add food
  const addFood = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const data = await apiRequest("/api/nutrition", {
        method: "POST",
        body: JSON.stringify({
          date: today,
          foodName,
          mealType,
          calories: Number(calories || 0),
          protein: 0,
          carbohydrates: 0,
          fats: 0
        })
      });

      const newFood = data.food || data;
      setFoods((previous) => [...previous, newFood]);
      setFoodName("");
      setCalories("");
      await refreshWellness();
      setSuccess("Food entry added!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Add sleep record
  const addSleep = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const data = await apiRequest("/api/sleep", {
        method: "POST",
        body: JSON.stringify({
          date: today,
          bedtime,
          wakeupTime,
          duration: Number(sleepDuration),
          quality: sleepQuality
        })
      });

      const newSleep = data.sleep || data;
      setSleepRecords((previous) => [
        newSleep,
        ...previous.filter((record) => record.date !== today)
      ]);

      await refreshWellness();
      setSuccess("Sleep record saved!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const menuItems = [
    "Dashboard",
    "Hydration",
    "Workouts",
    "Nutrition",
    "Sleep",
    "AI Recommendations"
  ];

  // Login / registration page
  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-brand">
          <div className="brand-icon">🌿</div>
          <h1>WellnessAI</h1>
          <p>Your personal wellness companion</p>
        </div>

        <div className="auth-card">
          <h2>{isRegister ? "Create your account" : "Welcome back!"}</h2>
          <p className="auth-subtitle">
            {isRegister
              ? "Start building healthier habits today."
              : "Sign in to continue your wellness journey."}
          </p>

          <form onSubmit={handleAuth}>
            {isRegister && (
              <label>
                Full name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  required
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                minLength={8}
                required
              />
            </label>

            {error && <p className="error-message">{error}</p>}
            {success && <p className="success-message">{success}</p>}

            <button className="primary-button" disabled={loading}>
              {loading
                ? "Please wait..."
                : isRegister
                  ? "Create Account"
                  : "Login"}
            </button>
          </form>

          <p className="switch-auth">
            {isRegister ? "Already have an account?" : "New to WellnessAI?"}
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
                setSuccess("");
              }}
            >
              {isRegister ? "Login" : "Create an account"}
            </button>
          </p>

          <p className="backend-indicator">
            Backend: {backendStatus}
          </p>
        </div>
      </div>
    );
  }

  // Main application
  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">🌿 WellnessAI</div>
        <p className="menu-label">MENU</p>

        {menuItems.map((item) => (
          <button
            key={item}
            className={`menu-item ${activeTab === item ? "active" : ""}`}
            onClick={() => {
              setActiveTab(item);
              setError("");
              setSuccess("");
            }}
          >
            {item === "Dashboard" && "▦ "}
            {item === "Hydration" && "💧 "}
            {item === "Workouts" && "🏃 "}
            {item === "Nutrition" && "🥗 "}
            {item === "Sleep" && "😴 "}
            {item === "AI Recommendations" && "✨ "}
            {item}
          </button>
        ))}

        <div className="sidebar-bottom">
          <p>
            Backend: <span className="online-dot">●</span> {backendStatus}
          </p>
          <button className="logout-button" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>{activeTab}</h2>
            <p>Your personal wellness overview</p>
          </div>

          <div className="profile">
            <div className="avatar">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>
            <span>{user?.name || "User"}</span>
          </div>
        </header>

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}
        {loading && <p>Loading your information...</p>}

        {activeTab === "Dashboard" && (
          <>
            <section className="hero-section">
              <div>
                <p className="eyebrow">YOUR WELLNESS JOURNEY</p>
                <h1>Hello, {user?.name || "there"}! 👋</h1>
                <p>Small healthy habits create a healthier, happier you.</p>
              </div>
              <div className="hero-emoji">🌱</div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <span>💧</span>
                <p>Water intake</p>
                <h2>{water} / 8</h2>
                <small>Glasses today</small>
              </div>

              <div className="stat-card">
                <span>🏃</span>
                <p>Workouts</p>
                <h2>{workouts.length}</h2>
                <small>Recorded workouts</small>
              </div>

              <div className="stat-card">
                <span>🥗</span>
                <p>Nutrition</p>
                <h2>{foods.length}</h2>
                <small>Food entries today</small>
              </div>

              <div className="stat-card">
                <span>😴</span>
                <p>Sleep</p>
                <h2>{sleepRecords.filter((r) => r.date === today).length}</h2>
                <small>Records today</small>
              </div>
            </section>

            <section className="feature-card">
              <h2>🌟 Daily Wellness Activity Score</h2>
              <h1>{wellness.score ?? 0} / 100</h1>
              <p>
                Hydration: {wellness.breakdown?.hydration ?? 0}/25 ·
                Sleep: {wellness.breakdown?.sleep ?? 0}/25 ·
                Workouts: {wellness.breakdown?.workouts ?? 0}/25 ·
                Nutrition: {wellness.breakdown?.nutrition ?? 0}/25
              </p>
              <small>
                A demo score based on logged activities, not a medical assessment.
              </small>
            </section>

            <section className="feature-grid">
              {menuItems.slice(1).map((item) => (
                <div className="feature-card" key={item}>
                  <h3>{item}</h3>
                  <p>Open this section to manage your {item.toLowerCase()}.</p>
                  <button onClick={() => setActiveTab(item)}>
                    Open {item}
                  </button>
                </div>
              ))}
            </section>
          </>
        )}

        {activeTab === "Hydration" && (
          <section className="feature-card">
            <h2>💧 Hydration Tracker</h2>
            <p>Track your water intake for today.</p>
            <h1>{water} / 8 glasses</h1>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${Math.min((water / 8) * 100, 100)}%` }}
              />
            </div>

            <button onClick={addWater} disabled={saving || water >= 8}>
              {saving ? "Saving..." : "+ Add one glass"}
            </button>

            <button
              className="secondary-button"
              onClick={resetWater}
              disabled={saving || water === 0}
            >
              Reset
            </button>
          </section>
        )}

        {activeTab === "Workouts" && (
          <section className="feature-card">
            <h2>🏃 Workout Planner</h2>
            <p>Add and manage your activities.</p>

            <form onSubmit={addWorkout}>
              <label>
                Workout name
                <input
                  value={workoutTitle}
                  onChange={(e) => setWorkoutTitle(e.target.value)}
                  placeholder="Example: Morning walk"
                  required
                />
              </label>

              <label>
                Category
                <select
                  value={workoutCategory}
                  onChange={(e) => setWorkoutCategory(e.target.value)}
                >
                  <option>General</option>
                  <option>Cardio</option>
                  <option>Strength</option>
                  <option>Yoga</option>
                  <option>Flexibility</option>
                </select>
              </label>

              <label>
                Duration (minutes)
                <input
                  type="number"
                  min="1"
                  value={workoutDuration}
                  onChange={(e) => setWorkoutDuration(e.target.value)}
                  required
                />
              </label>

              <button disabled={saving}>
                {saving ? "Saving..." : "Add Workout"}
              </button>
            </form>

            <h3>Your workouts</h3>

            {workouts.length === 0 ? (
              <p>No workouts added yet.</p>
            ) : (
              workouts.map((workout, index) => (
                <div key={workout._id || index}>
                  <p>
                    {workout.title} — {workout.duration} minutes
                    {" "}({workout.status || "planned"})
                  </p>

                  {workout.status !== "completed" && workout._id && (
                    <button
                      onClick={() => completeWorkout(workout._id)}
                      disabled={saving}
                    >
                      Mark completed
                    </button>
                  )}
                </div>
              ))
            )}
          </section>
        )}

        {activeTab === "Nutrition" && (
          <section className="feature-card">
            <h2>🥗 Nutrition Tracker</h2>
            <p>Record the food you eat.</p>

            <form onSubmit={addFood}>
              <label>
                Food name
                <input
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  placeholder="Example: Oats"
                  required
                />
              </label>

              <label>
                Meal
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value)}
                >
                  <option>Breakfast</option>
                  <option>Lunch</option>
                  <option>Dinner</option>
                  <option>Snack</option>
                </select>
              </label>

              <label>
                Calories (optional)
                <input
                  type="number"
                  min="0"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  placeholder="Example: 150"
                />
              </label>

              <button disabled={saving}>
                {saving ? "Saving..." : "Add Food"}
              </button>
            </form>

            <h3>Today's food entries</h3>

            {foods.length === 0 ? (
              <p>No food entries added yet.</p>
            ) : (
              foods.map((food, index) => (
                <p key={food._id || index}>
                  {food.foodName} — {food.mealType}
                  {food.calories ? ` — ${food.calories} calories` : ""}
                </p>
              ))
            )}
          </section>
        )}

        {activeTab === "Sleep" && (
          <section className="feature-card">
            <h2>😴 Sleep Tracker</h2>
            <p>Record your sleep routine.</p>

            <form onSubmit={addSleep}>
              <label>
                Bedtime
                <input
                  type="time"
                  value={bedtime}
                  onChange={(e) => setBedtime(e.target.value)}
                  required
                />
              </label>

              <label>
                Wake-up time
                <input
                  type="time"
                  value={wakeupTime}
                  onChange={(e) => setWakeupTime(e.target.value)}
                  required
                />
              </label>

              <label>
                Sleep duration (hours)
                <input
                  type="number"
                  min="0.5"
                  max="24"
                  step="0.5"
                  value={sleepDuration}
                  onChange={(e) => setSleepDuration(e.target.value)}
                  required
                />
              </label>

              <label>
                Sleep quality
                <select
                  value={sleepQuality}
                  onChange={(e) => setSleepQuality(e.target.value)}
                >
                  <option>Poor</option>
                  <option>Fair</option>
                  <option>Good</option>
                  <option>Excellent</option>
                </select>
              </label>

              <button disabled={saving}>
                {saving ? "Saving..." : "Save Sleep Record"}
              </button>
            </form>

            <h3>Sleep history</h3>

            {sleepRecords.length === 0 ? (
              <p>No sleep records added yet.</p>
            ) : (
              sleepRecords.map((record, index) => (
                <p key={record._id || index}>
                  {record.date} — {record.duration} hours — {record.quality}
                </p>
              ))
            )}
          </section>
        )}

        {activeTab === "AI Recommendations" && (
          <section className="feature-card">
            <h2>✨ Personalized Wellness Recommendations</h2>
            <p>
              Suggestions generated from your daily activity records.
            </p>

    <button
      onClick={loadRecommendations}
      disabled={recommendationLoading}
    >
      {recommendationLoading
        ? "Generating..."
        : "↻ Generate Recommendations"}
    </button>

    {recommendationLoading && (
      <p>Analysing your daily wellness activity...</p>
    )}

    {!recommendationLoading && recommendations.length === 0 && (
      <p>
        No recommendations available yet. Try generating them again.
      </p>
    )}

    <div className="recommendation-list">
      {recommendations.map((item, index) => (
        <div className="recommendation-card" key={index}>
          <h3>
            {item.icon} {item.title}
          </h3>

          <p>{item.message}</p>

          <p>
            <strong>Category:</strong> {item.category}
          </p>

          <p>
            <strong>Priority:</strong> {item.priority}
          </p>
        </div>
      ))}
    </div>

    <small>
      These are rule-based activity suggestions, not medical advice
      or output from an external AI model.
    </small>
  </section>
)}


        <footer className="dashboard-footer">
          WellnessAI · Your journey towards healthier habits.
        </footer>
      </main>
    </div>
  );
}

export default App;

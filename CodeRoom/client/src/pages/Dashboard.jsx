import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
  const [showRooms, setShowRooms] = useState(true);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="dashboard-container">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="logo">
          <h1>Code<span>Room</span></h1>
          <p>Code • Collaborate • Learn</p>
        </div>

        <nav>

          <Link to="/home" className="nav-item active">
            🏠 Dashboard
          </Link>

          <Link to="/profile" className="nav-item">
            👤 My Profile
          </Link>

          <div
            className="nav-item"
            onClick={() => setShowRooms(!showRooms)}
          >
            💻 Create Code Room
            <span>{showRooms ? "⌄" : "›"}</span>
          </div>

          {showRooms && (
            <div className="submenu">
              <Link to="/create-room">
                ⚡ Create CodeRoom
              </Link>

              <Link to="/join-room">
                👥 Join CodeRoom
              </Link>
            </div>
          )}

          <Link to="/video-call" className="nav-item">
            🎥 Create Video Call
          </Link>

          <Link to="/chat" className="nav-item">
            💬 Chatting
          </Link>

          <Link to="/saved-codes" className="nav-item">
            💾 Save Code
          </Link>

          <Link to="/settings" className="nav-item">
            ⚙️ Settings
          </Link>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            🚪 Logout
          </button>

        </nav>

        <div className="sidebar-bottom">
          🚀 Code Better Together!
        </div>

      </aside>


      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* TOPBAR */}
        <header className="topbar">

          <h2>Dashboard</h2>

          <div className="user-info">
            <span>🔔</span>
            <span>👤 {user.name || "User"}</span>
          </div>

        </header>


        {/* WELCOME SECTION */}
        <section className="welcome-section">

          <div>
            <h1>
              Welcome back,
              <span> {user.name || "Developer"}!</span> 👋
            </h1>

            <p>
              Ready to code, collaborate and build something amazing together?
            </p>
          </div>

          <div className="welcome-icon">
            💻
          </div>

        </section>


        {/* STATS */}
        <section className="stats-container">

          <div className="stat-card">
            <h3>💻</h3>
            <p>My Code Rooms</p>
            <h2>Explore</h2>
          </div>

          <div className="stat-card">
            <h3>👥</h3>
            <p>Collaborate</p>
            <h2>Together</h2>
          </div>

          <div className="stat-card">
            <h3>💾</h3>
            <p>Saved Codes</p>
            <h2>My Codes</h2>
          </div>

          <div className="stat-card">
            <h3>🎥</h3>
            <p>Video Meetings</p>
            <h2>Connect</h2>
          </div>

        </section>


        {/* CREATE ROOM SECTION */}
        <section className="room-section">

          <h2>⚡ Create Code Room</h2>

          <p>
            Start a new coding room or join an existing one.
          </p>

          <div className="room-options">

            {/* CREATE NEW ROOM */}
            <div className="room-card create-card">

              <div className="room-icon">➕</div>

              <h3>Create New Room</h3>

              <p>
                Generate a new room and share the room ID with friends.
              </p>

              <button
                onClick={() => navigate("/create-room")}
              >
                Create Room →
              </button>

            </div>


            {/* JOIN ROOM */}
            <div className="room-card join-card">

              <div className="room-icon">👥</div>

              <h3>Join Existing Room</h3>

              <p>
                Enter room ID to join a collaborative coding session.
              </p>

              <button
                onClick={() => navigate("/join-room")}
              >
                Join Room →
              </button>

            </div>

          </div>

        </section>


        {/* QUICK ACTIONS */}
        <section className="quick-section">

          <h2>🚀 Quick Actions</h2>

          <Link to="/video-call">🎥 Create Video Call →</Link>

          <Link to="/chat">💬 Chat with Team →</Link>

          <Link to="/saved-codes">💾 View Saved Code →</Link>

          <Link to="/settings">⚙️ Open Settings →</Link>

        </section>


        {/* FOOTER */}
        <footer>
          <h3>CodeRoom - Build. Share. Grow.</h3>
          <p>Your Coding Collaboration Partner</p>
        </footer>

      </main>

    </div>
  );
}

export default Dashboard;
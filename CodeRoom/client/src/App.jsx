
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate
} from "react-router-dom";

import "./App.css";

import Room from "./pages/Room";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MySavedCodes from "./pages/MySavedCodes";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";



// CREATE AND JOIN ROOM PAGE
function Home() {

  const [roomId, setRoomId] = useState("");
  const [createdRoomId, setCreatedRoomId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const API_URL = "http://localhost:5000/api/rooms";


  // CREATE ROOM
  const createRoom = async () => {

    try {

      setLoading(true);
      setError("");
      setSuccess("");
      setCreatedRoomId("");

      const response = await fetch(`${API_URL}/create`, {
        method: "POST"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Room creation failed");
      }

      setCreatedRoomId(data.room.roomId);

      setSuccess(
        "Room created successfully! Share this ID with your friends."
      );

    } catch (error) {

      setError(error.message);

    } finally {

      setLoading(false);

    }

  };


  // COPY ROOM ID
  const copyRoomId = async () => {

    try {

      await navigator.clipboard.writeText(createdRoomId);

      setSuccess("Room ID copied successfully!");

    } catch {

      setError("Unable to copy Room ID.");

    }

  };


  // JOIN ROOM
  const joinRoom = async () => {

    try {

      if (!roomId.trim()) {
        setError("Please enter Room ID");
        return;
      }

      setLoading(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/${encodeURIComponent(roomId.trim())}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Room not found");
      }

      navigate(`/room/${data.room.roomId}`);

    } catch (error) {

      setError(error.message);

    } finally {

      setLoading(false);

    }

  };


  // ENTER CREATED ROOM
  const enterCreatedRoom = () => {

    if (createdRoomId) {
      navigate(`/room/${createdRoomId}`);
    }

  };


  return (

    <div className="app">

      <header className="navbar">

        <h1>
          Code<span>Room</span>
        </h1>

        <p>Real-Time Collaborative Code Editor</p>

      </header>


      <main className="container">

        <div className="welcome">

          <h2>Welcome to CodeRoom 🚀</h2>

          <p>
            Code Together. Learn Together.
            Build Together.
          </p>

        </div>


        {/* CREATE ROOM */}

        <div className="room-card">

          <h2>Create New Room</h2>

          <p>
            Start a new coding session with your friends.
          </p>

          <button
            onClick={createRoom}
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Room"}
          </button>


          {createdRoomId && (

            <div className="created-room">

              <h3>Your Room ID</h3>

              <div className="room-id">
                {createdRoomId}
              </div>

              <button onClick={copyRoomId}>
                Copy Room ID
              </button>

              <button onClick={enterCreatedRoom}>
                Enter Room
              </button>

            </div>

          )}

        </div>


        {/* JOIN ROOM */}

        <div className="room-card">

          <h2>Join Existing Room</h2>

          <p>
            Enter your Room ID to join a coding session.
          </p>

          <input
            type="text"
            placeholder="Enter Room ID"
            value={roomId}
            onChange={(e) => {
              setRoomId(e.target.value);
              setError("");
            }}
          />

          <button
            onClick={joinRoom}
            disabled={loading}
          >
            {loading ? "Joining..." : "Join Room"}
          </button>

        </div>


        {error && (
          <div className="error">{error}</div>
        )}

        {success && (
          <div className="success">{success}</div>
        )}

      </main>


      <footer>
        <p>© 2026 CodeRoom | Built with MERN Stack</p>
      </footer>

    </div>

  );

}


// MAIN APP
function App() {

  return (

    <BrowserRouter>

  <Routes>

    {/* PUBLIC ROUTES */}

    <Route path="/" element={<Login />} />

    <Route path="/login" element={<Login />} />

    <Route path="/register" element={<Register />} />


    {/* PROTECTED ROUTES */}

    <Route element={<ProtectedRoute />}>

      <Route path="/home" element={<Dashboard />} />

      <Route path="/create-room" element={<Home />} />

      <Route path="/join-room" element={<Home />} />

      <Route path="/saved-codes" element={<MySavedCodes />} />

      <Route path="/room/:roomId" element={<Room />} />

    </Route>

  </Routes>

</BrowserRouter>
  );

}

export default App;
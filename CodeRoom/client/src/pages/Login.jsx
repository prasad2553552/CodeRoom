import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, password })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/home");

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">

      {/* LEFT 3D IMAGE SECTION */}

      <div className="auth-visual">

        <div className="visual-overlay">

          <h1>
            Code<span>Room</span>
          </h1>

          <h2>Welcome to the Coding World!</h2>

          <p>
            Code Together. Learn Together.
            Build Something Amazing.
          </p>

        </div>

        {/* LAMP PULL STRING */}

        <button
          className="lamp-pull"
          onClick={() => navigate("/register")}
          title="Pull to Open Register"
        >
          <span className="pull-string"></span>

          <span className="pull-ball"></span>

          <span className="pull-text">
            Register
          </span>
        </button>

      </div>

      {/* RIGHT LOGIN FORM */}

      <div className="auth-form-section">

        <div className="auth-card">

          <h1>
            Code<span>Room</span>
          </h1>

          <h2>Welcome Back! 👋</h2>

          <p>
            Login to continue coding together.
          </p>

          <form onSubmit={handleLogin}>

            <input
              type="email"
              placeholder="Enter Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && (
              <p className="error">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>

          </form>

          <p className="auth-switch">
            Don't have an account?
            {" "}
            <Link to="/register">
              Register
            </Link>
          </p>

        </div>

      </div>

    </div>
  );
}

export default Login;
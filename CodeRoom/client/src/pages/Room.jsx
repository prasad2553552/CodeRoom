import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import Editor from "@monaco-editor/react";

const SOCKET_URL = "http://localhost:5000";

const languages = [
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "c", label: "C" },
  { value: "html", label: "HTML" },
  { value: "react", label: "React" }
];

const starterCode = {
  javascript: '// JavaScript Code\nconsole.log("Hello World!");',
  python: '# Python Code\nprint("Hello World!")',
  java: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello World!");\n  }\n}',
  c: '#include <stdio.h>\n\nint main() {\n  printf("Hello World!");\n  return 0;\n}',
  html: '<!DOCTYPE html>\n<html>\n<head>\n<title>CodeRoom</title>\n</head>\n<body>\n<h1>Hello CodeRoom!</h1>\n</body>\n</html>',
  react: 'function App() {\n  return <h1>Hello CodeRoom!</h1>;\n}\n\nexport default App;'
};

function Room() {

  const { roomId } = useParams();
  const navigate = useNavigate();

  const socketRef = useRef(null);

  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(starterCode.javascript);
  const [output, setOutput] = useState("Welcome to CodeRoom Output Console!");

  const [connected, setConnected] = useState(false);
  const [users, setUsers] = useState(1);

  const [participants, setParticipants] = useState([]);

  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // SAVE CODE STATES

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);

  // SOCKET CONNECTION

  useEffect(() => {

    const newSocket = io(SOCKET_URL);

    socketRef.current = newSocket;

    newSocket.on("connect", () => {

      setConnected(true);

      console.log("Socket connected:", newSocket.id);

      newSocket.emit("join-room", roomId);

    });

    newSocket.on("disconnect", () => {

      setConnected(false);

    });

    // RECEIVE CODE

    newSocket.on("receive-code", (newCode) => {

      setCode(newCode);

    });

    // RECEIVE LANGUAGE

    newSocket.on("receive-language", (newLanguage) => {

      setLanguage(newLanguage);

    });

    // USER COUNT

    newSocket.on("user-count", (userCount) => {

      setUsers(userCount);

    });

    // LIVE PARTICIPANTS

    newSocket.on("room-users", (usersList) => {

      setParticipants(usersList);

      setUsers(usersList.length);

    });

    // ROOM JOINED

    newSocket.on("room-joined", (data) => {

      setUsers(data.userCount);

      console.log("Joined room:", data.roomId);

    });

    // ROOM ERROR

    newSocket.on("room-error", (message) => {

      alert(message);

      navigate("/");

    });

    return () => {

      newSocket.disconnect();

      socketRef.current = null;

    };

  }, [roomId, navigate]);

  // CODE CHANGE

  const handleCodeChange = (value) => {

    const updatedCode = value || "";

    setCode(updatedCode);

    if (socketRef.current?.connected) {

      socketRef.current.emit("code-change", {
        roomId,
        code: updatedCode
      });

    }

  };

  // LANGUAGE CHANGE

  const handleLanguageChange = (e) => {

    const newLanguage = e.target.value;

    setLanguage(newLanguage);

    const newCode = starterCode[newLanguage] || "";

    setCode(newCode);

    setOutput("Language changed. Ready to run.");

    setShowPreview(false);

    if (socketRef.current?.connected) {

      socketRef.current.emit("language-change", {
        roomId,
        language: newLanguage
      });

      socketRef.current.emit("code-change", {
        roomId,
        code: newCode
      });

    }

  };

  // RUN CODE

  const handleRunCode = async () => {

    setLoading(true);

    setShowPreview(false);

    setOutput("Running code...");

    try {

      // HTML PREVIEW

      if (language === "html") {

        setShowPreview(true);

        setOutput("HTML Preview is ready!");

        return;

      }

      // REACT PREVIEW

      if (language === "react") {

        setOutput(
          "React preview requires a separate React runtime setup."
        );

        return;

      }

      // PROGRAMMING LANGUAGE EXECUTION

      const response = await fetch(
        `${SOCKET_URL}/api/execute`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            language,
            code
          })

        }
      );

      const data = await response.json();

      if (!response.ok) {

        throw new Error(
          data.message || "Code execution failed"
        );

      }

      setOutput(
        data.output ||
        data.stderr ||
        "Code executed successfully."
      );

    } catch (error) {

      setOutput("Error: " + error.message);

    } finally {

      setLoading(false);

    }

  };

  // SAVE CODE

  const handleSaveCode = async () => {

    if (!fileName.trim()) {

      alert("Please enter file name");

      return;

    }

    const token = localStorage.getItem("token");

    if (!token) {

      alert("Please login again");

      return;

    }

    try {

      setSaving(true);

      const response = await fetch(
        `${SOCKET_URL}/api/saved-codes/save`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({
            title: fileName.trim(),
            code,
            language,
            roomId
          })

        }
      );

      const data = await response.json();

      if (!response.ok) {

        throw new Error(
          data.message || "Code saving failed"
        );

      }

      alert("Code saved successfully! 💾");

      setFileName("");

      setShowSaveModal(false);

    } catch (error) {

      alert(error.message);

    } finally {

      setSaving(false);

    }

  };

  // COPY ROOM ID

  const copyRoomId = async () => {

    try {

      await navigator.clipboard.writeText(roomId);

      setOutput("Room ID copied successfully!");

    } catch (error) {

      setOutput("Unable to copy Room ID.");

    }

  };

  // LEAVE ROOM

  const leaveRoom = () => {

    socketRef.current?.disconnect();

    navigate("/");

  };

  return (

    <div className="min-h-screen bg-gray-950 text-white">

      {/* NAVBAR */}

      <nav className="flex justify-between items-center p-4 bg-gray-900 flex-wrap gap-3">

        <h1 className="text-2xl font-bold text-blue-400">
          CodeRoom 🚀
        </h1>

        <div className="flex gap-4 items-center flex-wrap">

          <button
            onClick={copyRoomId}
            className="bg-gray-800 px-3 py-2 rounded hover:bg-gray-700"
          >
            Room: {roomId} 📋
          </button>

          <span className={connected ? "text-green-400" : "text-red-400"}>
            {connected ? "● Connected" : "● Disconnected"}
          </span>

          <span className="text-blue-400">
            👥 Users: {users}
          </span>

          <button
            onClick={leaveRoom}
            className="bg-red-600 px-4 py-2 rounded hover:bg-red-700"
          >
            Leave Room
          </button>

        </div>

      </nav>

      {/* LIVE PARTICIPANTS */}

      <div className="mx-4 mt-4 bg-gray-900 border border-gray-800 rounded-lg p-4">

        <div className="flex justify-between items-center mb-4">

          <h2 className="text-lg font-bold text-green-400">
            👥 Live Participants
          </h2>

          <span className="bg-green-900 text-green-300 px-3 py-1 rounded-full text-sm">
            {participants.length} Online
          </span>

        </div>

        <div className="flex flex-wrap gap-3">

          {participants.map((user) => {

            const isMe = user.id === socketRef.current?.id;

            return (

              <div
                key={user.id}
                className="flex items-center gap-3 bg-gray-800 px-4 py-3 rounded-lg border border-gray-700"
              >

                <div className="relative">

                  <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold">
                    {isMe ? "Y" : "U"}
                  </div>

                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-800"></span>

                </div>

                <div>

                  <p className="font-semibold text-white">
                    {isMe ? "You" : "User"}
                  </p>

                  <p className="text-xs text-green-400">
                    ● Online
                  </p>

                </div>

              </div>

            );

          })}

          {participants.length === 0 && (

            <p className="text-gray-400">
              Waiting for participants...
            </p>

          )}

        </div>

      </div>

      {/* TOOLBAR */}

      <div className="flex justify-between items-center p-4 flex-wrap gap-3">

        <select
          value={language}
          onChange={handleLanguageChange}
          className="bg-gray-800 p-3 rounded border border-gray-700"
        >

          {languages.map((lang) => (

            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>

          ))}

        </select>

        <div className="flex gap-3 flex-wrap">

          {/* SAVE CODE BUTTON */}

          <button
            onClick={() => setShowSaveModal(true)}
            className="bg-blue-600 px-6 py-3 rounded-lg hover:bg-blue-700 font-semibold"
          >
            💾 Save Code
          </button>

          {/* RUN CODE BUTTON */}

          <button
            onClick={handleRunCode}
            disabled={loading}
            className="bg-green-600 px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
          >
            {loading ? "Running..." : "▶ Run Code"}
          </button>

        </div>

      </div>

      {/* CODE EDITOR */}

      <div className="p-4">

        <div className="rounded-lg overflow-hidden border border-gray-700">

          <Editor
            height="60vh"
            theme="vs-dark"
            language={
              language === "react"
                ? "javascript"
                : language
            }
            value={code}
            onChange={handleCodeChange}
            options={{

              fontSize: 16,

              minimap: {
                enabled: false
              },

              automaticLayout: true,

              wordWrap: "on",

              lineNumbers: "on",

              tabSize: 2,

              scrollBeyondLastLine: false

            }}
          />

        </div>

      </div>

      {/* SAVE CODE MODAL */}

      {showSaveModal && (

        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">

          <div className="bg-gray-900 p-6 rounded-xl w-full max-w-md border border-gray-700 shadow-2xl">

            <h2 className="text-xl font-bold text-blue-400 mb-2">
              💾 Save Your Code
            </h2>

            <p className="text-gray-400 text-sm mb-4">
              Enter a file name to save your code.
            </p>

            <input
              type="text"
              placeholder="Enter File Name"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !saving) {
                  handleSaveCode();
                }
              }}
              className="w-full p-3 rounded bg-gray-800 border border-gray-600 mb-4 outline-none focus:border-blue-500"
            />

            <div className="flex gap-3">

              <button
                onClick={handleSaveCode}
                disabled={saving}
                className="bg-blue-600 px-4 py-3 rounded-lg flex-1 hover:bg-blue-700 disabled:opacity-50 font-semibold"
              >
                {saving ? "Saving..." : "Save Code"}
              </button>

              <button
                onClick={() => {
                  setShowSaveModal(false);
                  setFileName("");
                }}
                disabled={saving}
                className="bg-red-600 px-4 py-3 rounded-lg flex-1 hover:bg-red-700 font-semibold"
              >
                Cancel
              </button>

            </div>

          </div>

        </div>

      )}

      {/* OUTPUT CONSOLE */}

      <div className="mx-4 mb-5 bg-gray-900 rounded-lg p-4 border border-gray-800">

        <div className="flex justify-between items-center mb-3">

          <h2 className="text-xl font-bold text-green-400">
            Output Console
          </h2>

          <button
            onClick={() => setOutput("")}
            className="text-sm bg-gray-700 px-3 py-1 rounded hover:bg-gray-600"
          >
            Clear
          </button>

        </div>

        <pre className="whitespace-pre-wrap text-sm text-gray-200 min-h-20">
          {output}
        </pre>

      </div>

      {/* HTML LIVE PREVIEW */}

      {showPreview && language === "html" && (

        <div className="mx-4 mb-5 bg-gray-900 rounded-lg p-4 border border-gray-700">

          <h2 className="text-xl font-bold text-green-400 mb-3">
            HTML Live Preview
          </h2>

          <iframe
            title="HTML Preview"
            srcDoc={code}
            sandbox=""
            className="w-full h-96 bg-white rounded-lg"
          />

        </div>

      )}

      {/* FOOTER */}

      <footer className="text-center p-5 text-gray-500">

        © 2026 CodeRoom | Code Together. Learn Together. Build Together.

      </footer>

    </div>

  );

}

export default Room;
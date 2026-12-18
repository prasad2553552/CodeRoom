import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MySavedCodes.css";

const API_URL = "http://localhost:5000/api/saved-codes";

function MySavedCodes() {
  const navigate = useNavigate();

  const [savedCodes, setSavedCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCode, setSelectedCode] = useState(null);
  const [search, setSearch] = useState("");

  // FETCH SAVED CODES
  const fetchSavedCodes = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/my-codes`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch saved codes");
      }

      setSavedCodes(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedCodes();
  }, []);

  // DELETE SAVED CODE
  const deleteCode = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this code?"
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setSavedCodes((prev) =>
        prev.filter((item) => item._id !== id)
      );

      alert("Code deleted successfully!");

      if (selectedCode?._id === id) {
        setSelectedCode(null);
      }

    } catch (err) {
      alert(err.message);
    }
  };

  // SEARCH
  const filteredCodes = savedCodes.filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase()) ||
    item.language.toLowerCase().includes(search.toLowerCase())
  );

  return (<div className="min-h-screen bg-gray-950 text-white saved-codes-page">

      {/* HEADER */}

      <div className="flex justify-between items-center flex-wrap gap-4 mb-8">

        <h1 className="text-3xl font-bold text-blue-400">
          💾 My Saved Codes
        </h1>

        <button
          onClick={() => navigate("/home")}
          className="bg-blue-600 px-5 py-2 rounded-lg hover:bg-blue-700"
        >
          ← Back Home
        </button>

      </div>

      {/* SEARCH */}

      <input
        type="text"
        placeholder="Search by title or language..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full p-4 rounded-lg bg-gray-900 border border-gray-700 mb-8 outline-none focus:border-blue-500"
      />

      {/* LOADING */}

      {loading && (
        <p className="text-center text-blue-400">
          Loading saved codes...
        </p>
      )}

      {/* ERROR */}

      {error && (
        <p className="text-center text-red-400">
          {error}
        </p>
      )}

      {/* EMPTY */}

      {!loading && !error && filteredCodes.length === 0 && (
        <div className="text-center bg-gray-900 p-10 rounded-xl">

          <h2 className="text-2xl font-bold mb-3">
            No Saved Codes Found
          </h2>

          <p className="text-gray-400">
            Save your code from the coding room.
          </p>

        </div>
      )}

      {/* SAVED CODE CARDS */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {filteredCodes.map((item) => (

          <div
            key={item._id}
            className="bg-gray-900 border border-gray-800 p-6 rounded-xl hover:border-blue-500 transition"
          >

            <h2 className="text-xl font-bold text-blue-400 mb-3">
              {item.title}
            </h2>

            <p className="text-gray-400 mb-2">
              Language: {item.language}
            </p>

            <p className="text-gray-400 mb-5">
              Room ID: {item.roomId || "N/A"}
            </p>

            <div className="flex gap-3">

              <button
                onClick={() => setSelectedCode(item)}
                className="bg-blue-600 px-4 py-2 rounded-lg flex-1 hover:bg-blue-700"
              >
                View Code
              </button>

              <button
                onClick={() => deleteCode(item._id)}
                className="bg-red-600 px-4 py-2 rounded-lg hover:bg-red-700"
              >
                Delete
              </button>

            </div>

          </div>

        ))}

      </div>

      {/* VIEW CODE MODAL */}

      {selectedCode && (

        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">

          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-4xl">

            <div className="flex justify-between items-center mb-5">

              <div>
                <h2 className="text-2xl font-bold text-blue-400">
                  {selectedCode.title}
                </h2>

                <p className="text-gray-400 mt-1">
                  {selectedCode.language}
                </p>
              </div>

              <button
                onClick={() => setSelectedCode(null)}
                className="bg-red-600 px-4 py-2 rounded-lg"
              >
                Close ✕
              </button>

            </div>

            <pre className="bg-gray-950 p-5 rounded-lg overflow-auto max-h-96 text-green-400 text-sm whitespace-pre-wrap">
              {selectedCode.code}
            </pre>

            <button
              onClick={() => {
                navigator.clipboard.writeText(selectedCode.code);
                alert("Code copied!");
              }}
              className="bg-blue-600 px-5 py-2 rounded-lg mt-5 hover:bg-blue-700"
            >
              📋 Copy Code
            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default MySavedCodes;
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

require("dotenv").config();

const connectDB = require("./config/db");
const Room = require("./models/Room");

const roomRoutes = require("./routes/roomRoutes");
const executionRoutes = require("./routes/executionRoutes");
const authRoutes = require("./routes/authRoutes");
const savedCodeRoutes = require("./routes/savedCodeRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const server = http.createServer(app);

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// Middleware
app.use(cors({
    origin: CLIENT_URL
}));

app.use(express.json());

// Request Logger
app.use((req, res, next) => {
    console.log("Request:", req.method, req.url);
    next();
});

// Home Route
app.get("/", (req, res) => {
    res.send("CodeRoom Backend is Running!");
});

// API Routes
app.use("/api/rooms", roomRoutes);
app.use("/api/execute", executionRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/saved-codes", savedCodeRoutes);
// Socket.IO Setup
const io = new Server(server, {
    cors: {
        origin: CLIENT_URL,
        methods: ["GET", "POST"]
    }
});

// Socket Events
io.on("connection", (socket) => {

    console.log("User connected:", socket.id);

    // JOIN ROOM
    socket.on("join-room", async (roomId) => {

        try {

            if (!roomId) {
                socket.emit("room-error", "Room ID is required");
                return;
            }

            // Verify room in MongoDB
            const room = await Room.findOne({ roomId });

            if (!room) {
                socket.emit("room-error", "Room not found");
                return;
            }

            socket.join(roomId);

            const users = io.sockets.adapter.rooms.get(roomId);

            const userCount = users ? users.size : 0;

            console.log(`User joined room: ${roomId}`);

            // LIVE PARTICIPANTS
            const participants = [...users].map((id) => ({
                id,
                name: "User",
                online: true
            }));

            io.to(roomId).emit("room-users", participants);

            // USER COUNT
            io.to(roomId).emit("user-count", userCount);

            // NOTIFY OTHER USERS
            socket.to(roomId).emit("user-joined", {
                message: "A new user joined the room"
            });

            // JOIN SUCCESS
            socket.emit("room-joined", {
                success: true,
                roomId,
                userCount
            });

        } catch (error) {

            console.error("Join room error:", error);

            socket.emit("room-error", "Unable to join room");

        }

    });

    // CODE CHANGE
    socket.on("code-change", ({ roomId, code }) => {

        if (!roomId || typeof code !== "string") return;

        socket.to(roomId).emit("receive-code", code);

    });

    // LANGUAGE CHANGE
    socket.on("language-change", ({ roomId, language }) => {

        if (!roomId || !language) return;

        socket.to(roomId).emit("receive-language", language);

    });

    // DISCONNECTING
    socket.on("disconnecting", () => {

        for (const roomId of socket.rooms) {

            if (roomId !== socket.id) {

                const users = io.sockets.adapter.rooms.get(roomId);

                // Remove disconnected user from list
                const participants = users
                    ? [...users]
                        .filter(id => id !== socket.id)
                        .map(id => ({
                            id,
                            name: "User",
                            online: true
                        }))
                    : [];

                const remainingUsers = participants.length;

                // Update participants
                socket.to(roomId).emit("room-users", participants);

                // Update user count
                socket.to(roomId).emit("user-count", remainingUsers);

                console.log(
                    `User left room: ${roomId}. Remaining: ${remainingUsers}`
                );

            }

        }

    });

    // DISCONNECT
    socket.on("disconnect", () => {

        console.log("User disconnected:", socket.id);

    });

});

// 404 Route Not Found Handler
app.use((req, res, next) => {

    res.status(404).json({
        success: false,
        message: "API route not found"
    });

});

// Error Handler
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {

    try {

        await connectDB();

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {

        console.error("Server startup failed:", error.message);

        process.exit(1);

    }

};

startServer();

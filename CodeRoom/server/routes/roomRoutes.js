const express = require("express");

const router = express.Router();

const {
    createRoom,
    joinRoom
} = require("../controllers/roomController");

// Create new room
router.post("/create", createRoom);

// Join existing room
router.get("/:roomId", joinRoom);

module.exports = router;
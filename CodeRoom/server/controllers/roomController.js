const { randomUUID } = require("crypto");
const Room = require("../models/Room");

// CREATE ROOM
const createRoom = async (req, res, next) => {

    try {

        const roomId = randomUUID();

        const room = await Room.create({
            roomId
        });

        res.status(201).json({
            success: true,
            message: "Room created successfully",
            room
        });

    } catch (error) {

        next(error);

    }
};


// JOIN ROOM
const joinRoom = async (req, res, next) => {

    try {

        const { roomId } = req.params;

        if (!roomId || roomId.trim().length === 0) {

            return res.status(400).json({
                success: false,
                message: "Room ID is required"
            });

        }

        const room = await Room.findOne({ roomId });

        if (!room) {

            return res.status(404).json({
                success: false,
                message: "Room not found"
            });

        }

        res.status(200).json({
            success: true,
            message: "Room joined successfully",
            room
        });

    } catch (error) {

        next(error);

    }

};


module.exports = {
    createRoom,
    joinRoom
};
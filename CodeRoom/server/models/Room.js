const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({

    roomId: {
        type: String,
        required: true,
        unique: true
    },

    code: {
        type: String,
        default: "// Start coding here..."
    }

}, {
    timestamps: true
});

const Room = mongoose.model("Room", roomSchema);

module.exports = Room;
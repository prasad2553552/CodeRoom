const mongoose = require("mongoose");

const savedCodeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      required: true
    },

    code: {
      type: String,
      required: true
    },

    language: {
      type: String,
      default: "javascript"
    },

    roomId: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("SavedCode", savedCodeSchema);
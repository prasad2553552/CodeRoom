const SavedCode = require("../models/SavedCode");

// SAVE CODE
const saveCode = async (req, res) => {
  try {
    const { title, code, language, roomId } = req.body;

    if (!title || !code) {
      return res.status(400).json({
        message: "Title and code are required"
      });
    }

    const savedCode = await SavedCode.create({
      userId: req.user.id,
      title,
      code,
      language,
      roomId
    });

    res.status(201).json({
      message: "Code saved successfully",
      savedCode
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// GET USER SAVED CODES
const getSavedCodes = async (req, res) => {
  try {
    const codes = await SavedCode.find({
      userId: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json(codes);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// DELETE SAVED CODE
const deleteSavedCode = async (req, res) => {
  try {
    const deletedCode = await SavedCode.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!deletedCode) {
      return res.status(404).json({
        message: "Saved code not found"
      });
    }

    res.status(200).json({
      message: "Code deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// EXPORT FUNCTIONS
module.exports = {
  saveCode,
  getSavedCodes,
  deleteSavedCode
};
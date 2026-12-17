const express = require("express");
const router = express.Router();

const {
  saveCode,
  getSavedCodes,
  deleteSavedCode
} = require("../controllers/savedCodeController");

const protect = require("../middleware/authMiddleware");

router.post("/save", protect, saveCode);

router.get("/my-codes", protect, getSavedCodes);

router.delete("/:id", protect, deleteSavedCode);

module.exports = router;
const mongoose = require("mongoose");

const ecoleSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, unique: true, trim: true },
    type: {
      type: String,
      enum: ["universite", "institut", "college", "lycee"],
      required: true,
    },
    ville: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Ecole", ecoleSchema);
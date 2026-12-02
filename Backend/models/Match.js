
import mongoose from "mongoose";

const matchSchema = new mongoose.Schema({
  perfilOrigen: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Perfil",
    required: true
  },

  perfilDestino: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Perfil",
    required: true
  },

  estado: {
    type: String,
    enum: ["pendiente", "confirmado", "rechazado"],
    default: "pendiente"
  },

  fecha: {
    type: Date,
    default: Date.now
  }
});

const Match = mongoose.model(
  "Match",
  matchSchema,
  "matches"
);

export default Match;

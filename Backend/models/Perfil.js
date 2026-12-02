
import mongoose from "mongoose";

const perfilSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true
  },

  usuario: {
    type: String,
    required: true,
    unique: true
  },


  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },


  password: {
    type: String,
    required: true
  },

  fotoUrl: {
    type: String,
    default: ""
  },

  onboardingCompleto: {
    type: Boolean,
    default: false
  },

  guardados: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Perfil"
    }
  ],

  atributos: {
    type: Object,
    default: {}
  }
});

const Perfil = mongoose.model(
  "Perfil",
  perfilSchema,
  "perfiles"
);

export default Perfil;


import mongoose from "mongoose";

export async function conectarDB() {
  await mongoose.connect(process.env.MONGODB_URI);

  console.log("MongoDB Atlas conectado correctamente");
}


import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    mensaje: "API de ViajARG funcionando correctamente"
  });
});

export default router;

const express = require("express");
const cors = require("cors");
const usuariosRouter = require("./index");

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  }),
);
app.use("/api", usuariosRouter);

module.exports = app;

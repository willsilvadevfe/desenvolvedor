import express from "express";
const app = express();

const users = [
  { id: 1, name: "Willian", email: "willian@gmail.com" },
  { id: 2, name: "Camila", email: "camila@bol.com" },
  { id: 3, name: "Roseli", email: "rose@outlook.com" },
  { id: 4, name: "Benjamin", email: "benjamin@company.com" },
];

app.get("/", (req, res) => {
  res.status(200).send(`Main port on running`);
});

app.get("/users", (req, res) => {
  res.send(users);
});

export default app;

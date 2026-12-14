import express from "express";
const app = express();

app.use(express.json());

const users = [
  { id: 1, name: "Willian", email: "willian@gmail.com" },
  { id: 2, name: "Camila", email: "camila@bol.com" },
  { id: 3, name: "Roseli", email: "rose@outlook.com" },
  { id: 4, name: "Benjamin", email: "benjamin@company.com" },
];

function buscarPorId(id) {
  return users.filter((user) => user.id == id);
}

function buscarPorIndex(id) {
  return users.findIndex((user) => user.id == id);
}

app.get("/", (req, res) => {
  res.status(200).send(`Main port on running`);
});

app.get("/users", (req, res) => {
  res.send(users);
});

app.get("/users/:id", (req, res) => {
  res.json(buscarPorId(req.params.id));
});

app.post("/users", (req, res) => {
  users.push(req.body);
  res.status(201).send("Usuário cadastrado com sucesso.");
});

app.delete("/users/:id", (req, res) => {
  let index = buscarPorIndex(req.params.id);
  users.splice(index, 1);
  res.send(`Usuário com id ${index} removido com sucesso.`);
});

app.put("/users/:id", (req, res) => {
  let index = buscarPorIndex(req.params.id);
  users[index].name = req.body.name;
  users[index].email = req.body.email;
  res.json(users);
});

export default app;

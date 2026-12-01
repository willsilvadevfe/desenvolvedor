const { promisify } = require("node:util");
const { randomBytes, scrypt } = require("node:crypto");
const express = require("express");
const Usuarios = require("./models/usuarios");

const router = express.Router();
const scryptAsync = promisify(scrypt);

const hashPassword = async (password) => {
  const salt = randomBytes(16).toString("hex");
  const key = await scryptAsync(password, salt, 64);
  return `${salt}:${key.toString("hex")}`;
};

router.get("/usuarios", async (_req, res) => {
  try {
    const usuarios = await Usuarios.findAll({
      attributes: ["id", "nome"],
      order: [["id", "ASC"]],
    });

    res.json(usuarios);
  } catch (error) {
    console.error("Erro ao consultar usuários:", error);
    res.status(500).json({ mensagem: "Erro ao consultar usuários." });
  }
});

router.post("/usuarios", async (req, res) => {
  const { id, nome, password } = req.body ?? {};

  if (
    !Number.isSafeInteger(id) ||
    id < 0 ||
    typeof nome !== "string" ||
    !nome.trim() ||
    nome.trim().length > 50 ||
    typeof password !== "string" ||
    !password
  ) {
    res.status(400).json({ mensagem: "Dados do usuário inválidos." });
    return;
  }

  try {
    const usuario = await Usuarios.create({
      id,
      nome: nome.trim(),
      password: await hashPassword(password),
    });

    res.status(201).json({ id: usuario.id, nome: usuario.nome });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      res.status(409).json({ mensagem: "Este ID já está cadastrado." });
      return;
    }

    console.error("Erro ao cadastrar usuário:", error);
    res.status(500).json({ mensagem: "Erro ao cadastrar usuário." });
  }
});

router.delete("/usuarios/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 0) {
    res.status(400).json({ mensagem: "ID do usuário inválido." });
    return;
  }

  try {
    const removidos = await Usuarios.destroy({ where: { id } });
    if (!removidos) {
      res.status(404).json({ mensagem: "Usuário não encontrado." });
      return;
    }

    res.json({ id });
  } catch (error) {
    console.error("Erro ao excluir usuário:", error);
    res.status(500).json({ mensagem: "Erro ao excluir usuário." });
  }
});

module.exports = router;

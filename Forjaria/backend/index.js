const { promisify } = require("node:util");
const {
  randomBytes,
  scrypt,
  timingSafeEqual,
} = require("node:crypto");
const express = require("express");
const Usuarios = require("./models/usuarios");
const Aprovacoes = require("./models/aprovacoes");

const router = express.Router();
const scryptAsync = promisify(scrypt);

const verificarSenha = async (password, passwordHash) => {
  const [salt, chaveHex] = passwordHash.split(":");
  if (!salt || !/^[\da-f]{128}$/i.test(chaveHex)) {
    return false;
  }

  const chaveArmazenada = Buffer.from(chaveHex, "hex");
  const chaveInformada = await scryptAsync(password, salt, chaveArmazenada.length);
  return timingSafeEqual(chaveArmazenada, chaveInformada);
};

const hashPassword = async (password) => {
  const salt = randomBytes(16).toString("hex");
  const key = await scryptAsync(password, salt, 64);
  return `${salt}:${key.toString("hex")}`;
};

router.get("/aprovacoes", async (_req, res) => {
  try {
    const aprovacoes = await Aprovacoes.findAll({
      order: [["createdAt", "DESC"]],
    });

    res.json(aprovacoes);
  } catch (error) {
    console.error("Erro ao consultar aprovações:", error);
    res.status(500).json({ mensagem: "Erro ao consultar aprovações." });
  }
});

router.post("/aprovacoes", async (req, res) => {
  const {
    login,
    password,
    equipamento,
    tipo,
    valvula,
    status,
    observacao,
  } = req.body ?? {};
  const id = typeof login === "string" && /^\d+$/.test(login) ? Number(login) : NaN;

  if (
    !Number.isSafeInteger(id) ||
    typeof password !== "string" ||
    !password ||
    typeof equipamento !== "string" ||
    !equipamento.trim() ||
    equipamento.trim().length > 50 ||
    !["V", "VS", "XV"].includes(tipo) ||
    !Number.isSafeInteger(valvula) ||
    valvula < 0 ||
    valvula > 9999 ||
    !["Aprovado", "Rejeitado"].includes(status) ||
    (status === "Rejeitado" &&
      (typeof observacao !== "string" || !observacao.trim()))
  ) {
    res.status(400).json({ mensagem: "Dados da aprovação inválidos." });
    return;
  }

  try {
    const usuario = await Usuarios.findByPk(id);
    if (!usuario || !(await verificarSenha(password, usuario.password))) {
      res.status(401).json({ mensagem: "Login ou senha inválidos." });
      return;
    }

    const aprovacao = await Aprovacoes.create({
      auditor: usuario.nome,
      equipamento: equipamento.trim(),
      tipo,
      valvula,
      status,
      observacao: status === "Rejeitado" ? observacao.trim() : null,
    });

    res.status(201).json(aprovacao);
  } catch (error) {
    console.error("Erro ao registrar aprovação:", error);
    res.status(500).json({ mensagem: "Erro ao registrar aprovação." });
  }
});

router.get("/usuarios/primeiro-acesso", async (_req, res) => {
  try {
    res.json({ configurado: (await Usuarios.count()) > 0 });
  } catch (error) {
    console.error("Erro ao verificar o primeiro acesso:", error);
    res.status(500).json({ mensagem: "Erro ao verificar a configuração inicial." });
  }
});

router.post("/usuarios/primeiro-acesso", async (req, res) => {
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
    res.status(400).json({ mensagem: "Dados do administrador inválidos." });
    return;
  }

  try {
    const usuario = await Usuarios.sequelize.transaction(async (transaction) => {
      if ((await Usuarios.count({ transaction })) > 0) {
        const error = new Error("A configuração inicial já foi concluída.");
        error.statusCode = 409;
        throw error;
      }

      return Usuarios.create(
        {
          id,
          nome: nome.trim(),
          password: await hashPassword(password),
        },
        { transaction },
      );
    });

    res.status(201).json({ id: usuario.id, nome: usuario.nome });
  } catch (error) {
    if (
      error.statusCode === 409 ||
      error.name === "SequelizeUniqueConstraintError"
    ) {
      res.status(409).json({ mensagem: "A configuração inicial já foi concluída." });
      return;
    }

    console.error("Erro ao configurar o administrador inicial:", error);
    res.status(500).json({ mensagem: "Erro ao configurar o administrador inicial." });
  }
});

router.post("/usuarios/autenticar", async (req, res) => {
  const { id, password } = req.body ?? {};

  if (!Number.isSafeInteger(id) || id < 0 || typeof password !== "string") {
    res.status(400).json({ mensagem: "Credenciais inválidas." });
    return;
  }

  try {
    const usuario = await Usuarios.findByPk(id);
    if (!usuario || !(await verificarSenha(password, usuario.password))) {
      res.status(401).json({ mensagem: "ID ou senha inválidos." });
      return;
    }

    res.json({ id: usuario.id, nome: usuario.nome });
  } catch (error) {
    console.error("Erro ao autenticar usuário:", error);
    res.status(500).json({ mensagem: "Erro ao autenticar usuário." });
  }
});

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

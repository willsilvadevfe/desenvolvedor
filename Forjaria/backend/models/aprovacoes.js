const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Aprovacoes = sequelize.define("aprovacoes", {
  auditor: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  equipamento: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  tipo: {
    type: DataTypes.STRING(5),
    allowNull: false,
  },
  valvula: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  status: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  observacao: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  pdfPath: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
});

module.exports = Aprovacoes;

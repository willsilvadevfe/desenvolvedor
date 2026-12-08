const path = require("node:path");

const getMachineDataDirectory = () =>
  path.join(
    process.env.PUBLIC || path.join(process.env.SystemDrive || "C:", "Users", "Public"),
    "Documents",
    "Forjaria",
  );

const getPdfSettingsPath = (app) =>
  path.join(
    app.isPackaged ? getMachineDataDirectory() : app.getPath("userData"),
    "pdf-settings.json",
  );

const getDefaultPdfDirectory = (app) =>
  app.isPackaged
    ? path.join(getMachineDataDirectory(), "Aprovacoes")
    : path.join(app.getPath("documents"), "Forjaria", "Aprovacoes");

module.exports = {
  getMachineDataDirectory,
  getPdfSettingsPath,
  getDefaultPdfDirectory,
};

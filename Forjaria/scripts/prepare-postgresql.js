const { spawn } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pipeline } = require("node:stream/promises");
const { Readable } = require("node:stream");

const ARCHIVE_URL =
  "https://get.enterprisedb.com/postgresql/postgresql-18.7-3-windows-x64-binaries.zip";
const ARCHIVE_SHA256 =
  "94467cc84fef454fd38706fe22596065bf3deab6e45e3514e8aeae5111db6523";
const VC_RUNTIME_DLLS = [
  "msvcp140.dll",
  "vcruntime140.dll",
  "vcruntime140_1.dll",
];
const POSTGRES_EXECUTABLES = [
  "createdb.exe",
  "initdb.exe",
  "pg_ctl.exe",
  "pg_dump.exe",
  "postgres.exe",
  "psql.exe",
];
const INCLUDED_LICENSES = [
  "commandlinetools_3rd_party_licenses.txt",
  "server_license.txt",
];
const projectRoot = path.resolve(__dirname, "..");
const buildResources = path.join(projectRoot, "build-resources");
const cacheDirectory = path.join(buildResources, ".cache");
const archivePath = path.join(
  cacheDirectory,
  "postgresql-18.7-3-windows-x64-binaries.zip",
);
const targetDirectory = path.join(buildResources, "postgresql");
const packageMarker = path.join(targetDirectory, ".forjaria-postgresql-build.json");

const pathExists = async (targetPath) => {
  try {
    await fs.access(targetPath);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") {
      return false;
    }
    throw error;
  }
};

const calculateSha256 = async (filePath) => {
  const hash = createHash("sha256");
  await pipeline(
    await fs.open(filePath, "r").then((file) => file.createReadStream()),
    hash,
  );
  return hash.digest("hex");
};

const downloadArchive = async () => {
  const response = await fetch(ARCHIVE_URL);
  if (!response.ok || !response.body) {
    throw new Error(
      `Download do PostgreSQL falhou: HTTP ${response.status} ${response.statusText}`,
    );
  }

  await pipeline(
    Readable.fromWeb(response.body),
    await fs.open(archivePath, "w").then((file) => file.createWriteStream()),
  );
};

const runPowerShell = async (command, failureMessage) => {
  await new Promise((resolve, reject) => {
    const process = spawn(
      "powershell.exe",
      [
        "-NoLogo",
        "-NoProfile",
        "-NonInteractive",
        "-ExecutionPolicy",
        "Bypass",
        "-Command",
        command,
      ],
      { stdio: ["ignore", "ignore", "pipe"], windowsHide: true },
    );
    let errorOutput = "";
    process.stderr.setEncoding("utf8");
    process.stderr.on("data", (chunk) => {
      errorOutput = `${errorOutput}${chunk}`.slice(-4000);
    });
    process.once("error", reject);
    process.once("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(errorOutput.trim() || `${failureMessage} (código ${code}).`));
    });
  });
};

const extractArchive = async (destination) => {
  const escapedArchive = archivePath.replace(/'/g, "''");
  const escapedDestination = destination.replace(/'/g, "''");
  const command = [
    "$ErrorActionPreference = 'Stop';",
    "Add-Type -AssemblyName System.IO.Compression.FileSystem;",
    `$archive = [System.IO.Compression.ZipFile]::OpenRead('${escapedArchive}');`,
    `try { $destination = [System.IO.Path]::GetFullPath('${escapedDestination}');`,
    `$licenses = @(${INCLUDED_LICENSES.map((license) => `'pgsql/${license}'`).join(", ")});`,
    `$executables = @(${POSTGRES_EXECUTABLES.map((executable) => `'${executable}'`).join(", ")});`,
    "foreach ($entry in $archive.Entries) {",
    "$name = $entry.FullName.Replace('\\', '/');",
    "$include = $licenses -contains $name;",
    "if ($name.StartsWith('pgsql/bin/', [System.StringComparison]::Ordinal)) {",
    "$fileName = [System.IO.Path]::GetFileName($name);",
    "$include = $name.EndsWith('.dll', [System.StringComparison]::OrdinalIgnoreCase) -or $executables -contains $fileName;",
    "} elseif ($name.StartsWith('pgsql/lib/', [System.StringComparison]::Ordinal)) {",
    "$include = -not $name.StartsWith('pgsql/lib/pgxs/', [System.StringComparison]::Ordinal);",
    "} elseif ($name.StartsWith('pgsql/share/', [System.StringComparison]::Ordinal)) { $include = $true }",
    "if (-not $include) { continue };",
    "if ($name.Split('/') -contains '..') { throw \"Invalid path in PostgreSQL archive: $name\" };",
    "$relative = $name.Substring(6).Replace('/', [System.IO.Path]::DirectorySeparatorChar);",
    "$target = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($destination, $relative));",
    "if (-not $target.StartsWith($destination + [System.IO.Path]::DirectorySeparatorChar, [System.StringComparison]::OrdinalIgnoreCase)) { throw \"Invalid destination in PostgreSQL archive: $name\" };",
    "if ($name.EndsWith('/')) { [System.IO.Directory]::CreateDirectory($target) | Out-Null; continue };",
    "[System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($target)) | Out-Null;",
    "[System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $target, $true);",
    "} } finally { $archive.Dispose() }",
  ].join(" ");

  await runPowerShell(command, "A extração seletiva do PostgreSQL falhou");
};

const copyMicrosoftRuntime = async (destination) => {
  const systemDirectory = path.join(process.env.WINDIR || "C:\\Windows", "System32");
  const sources = VC_RUNTIME_DLLS.map((dll) => path.join(systemDirectory, dll));
  const escapedSources = sources.map((source) => `'${source.replace(/'/g, "''")}'`);
  const command = [
    "$ErrorActionPreference = 'Stop';",
    `$files = @(${escapedSources.join(", ")});`,
    "foreach ($file in $files) {",
    "if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw \"Required Microsoft VC++ runtime file is missing: $file\" };",
    "$signature = Get-AuthenticodeSignature -LiteralPath $file;",
    "if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'Microsoft') { throw \"Microsoft signature verification failed: $file\" };",
    "}",
  ].join(" ");

  await runPowerShell(
    command,
    "Não foi possível verificar os arquivos do runtime Microsoft VC++",
  );
  await Promise.all(
    VC_RUNTIME_DLLS.map((dll) =>
      fs.copyFile(path.join(systemDirectory, dll), path.join(destination, dll)),
    ),
  );
};

const prepare = async () => {
  if (process.platform !== "win32" || process.arch !== "x64") {
    throw new Error(
      "A preparação do PostgreSQL portátil deve ser executada em Windows x64.",
    );
  }

  await fs.mkdir(cacheDirectory, { recursive: true });
  if (await pathExists(packageMarker)) {
    const marker = JSON.parse(await fs.readFile(packageMarker, "utf8"));
    const requiredFiles = [
      ...POSTGRES_EXECUTABLES.map((file) => path.join("bin", file)),
      ...VC_RUNTIME_DLLS.map((file) => path.join("bin", file)),
      path.join("lib", "plpgsql.dll"),
      path.join("share", "postgres.bki"),
    ];
    const binariesExist = (
      await Promise.all(
        requiredFiles.map((file) =>
          pathExists(path.join(targetDirectory, file)),
        ),
      )
    ).every(Boolean);
    const unwantedExecutablesExist = await pathExists(
      path.join(targetDirectory, "bin", "stackbuilder.exe"),
    );
    const unwantedDevelopmentFilesExist = await pathExists(
      path.join(targetDirectory, "lib", "pgxs"),
    );
    if (
      marker.packageFormat === 2 &&
      marker.sha256 === ARCHIVE_SHA256 &&
      binariesExist &&
      !unwantedExecutablesExist &&
      !unwantedDevelopmentFilesExist
    ) {
      console.log("PostgreSQL portátil 18.7 já está preparado.");
      return;
    }
    throw new Error(
      "Os binários PostgreSQL preparados não correspondem à versão esperada.",
    );
  }

  if (await pathExists(targetDirectory)) {
    throw new Error(
      "A pasta build-resources/postgresql existe sem marcador de integridade. Inspecione-a antes de substituí-la.",
    );
  }

  const cachedArchive = await pathExists(archivePath);
  if (!cachedArchive || (await calculateSha256(archivePath)) !== ARCHIVE_SHA256) {
    await fs.rm(archivePath, { force: true });
    console.log("Baixando binários oficiais do PostgreSQL 18.7...");
    await downloadArchive();
  }

  const actualHash = await calculateSha256(archivePath);
  if (actualHash !== ARCHIVE_SHA256) {
    await fs.rm(archivePath, { force: true });
    throw new Error(
      `Checksum SHA-256 inválido para o pacote PostgreSQL: ${actualHash}`,
    );
  }

  const extractionDirectory = path.join(
    cacheDirectory,
    `postgresql-extracted-${process.pid}`,
  );
  const stageDirectory = path.join(
    buildResources,
    `.postgresql-stage-${process.pid}`,
  );

  await fs.rm(extractionDirectory, { recursive: true, force: true });
  await fs.rm(stageDirectory, { recursive: true, force: true });
  await fs.mkdir(extractionDirectory, { recursive: true });
  try {
    await extractArchive(extractionDirectory);
    const postgresBin = path.join(extractionDirectory, "bin");
    if (!(await pathExists(path.join(postgresBin, "initdb.exe")))) {
      throw new Error(
        "O arquivo oficial não contém bin/initdb.exe na estrutura esperada.",
      );
    }

    await fs.rename(extractionDirectory, stageDirectory);
    await copyMicrosoftRuntime(path.join(stageDirectory, "bin"));
    const marker = {
      packageFormat: 2,
      version: "18.7-3",
      source: ARCHIVE_URL,
      sha256: ARCHIVE_SHA256,
      microsoftVcRuntimeDlls: VC_RUNTIME_DLLS,
      executables: POSTGRES_EXECUTABLES,
    };
    await fs.writeFile(
      path.join(stageDirectory, ".forjaria-postgresql-build.json"),
      JSON.stringify(marker, null, 2),
    );
    await fs.rename(stageDirectory, targetDirectory);
    console.log("PostgreSQL portátil 18.7 preparado com checksum verificado.");
  } finally {
    await fs.rm(extractionDirectory, { recursive: true, force: true });
    await fs.rm(stageDirectory, { recursive: true, force: true });
  }
};

prepare().catch((error) => {
  console.error("Falha ao preparar o PostgreSQL portátil:", error.message);
  process.exitCode = 1;
});

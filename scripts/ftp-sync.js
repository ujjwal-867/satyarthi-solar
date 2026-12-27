import * as ftp from "basic-ftp";
import path from "path";
import fs from "fs";

// Logs go to the console only. Never write host, user or server listings to a file in the repo.
function log(msg) {
  console.log(msg);
}

const SKIP_IF_SAME_SIZE_EXTS = new Set([".webp", ".jpg", ".jpeg", ".png", ".ico", ".pdf"]);

async function syncDirFast(client, localDir, relPath = "") {
  let remoteList = [];
  try {
    remoteList = await client.list();
  } catch {
    remoteList = [];
  }
  const remoteMap = new Map(remoteList.map((item) => [item.name, item]));

  const entries = fs.readdirSync(localDir, { withFileTypes: true });
  let uploaded = 0;
  let skipped = 0;

  for (const entry of entries) {
    const localPath = path.join(localDir, entry.name);
    const entryRel = relPath ? `${relPath}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      await client.ensureDir(entry.name);
      const res = await syncDirFast(client, localPath, entryRel);
      uploaded += res.uploaded;
      skipped += res.skipped;
      await client.cdup();
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      const localSize = fs.statSync(localPath).size;
      const remoteEntry = remoteMap.get(entry.name);

      // Skip unchanged heavy media/binary assets when remote byte size matches
      if (
        remoteEntry &&
        remoteEntry.isFile &&
        SKIP_IF_SAME_SIZE_EXTS.has(ext) &&
        remoteEntry.size === localSize
      ) {
        skipped++;
        continue;
      }

      await client.uploadFrom(localPath, entry.name);
      uploaded++;
    }
  }

  return { uploaded, skipped };
}

async function deploy() {
  const server = process.env.FTP_SERVER;
  const user = process.env.FTP_USERNAME;
  const password = process.env.FTP_PASSWORD;

  if (!server || !user || !password) {
    log("❌ Missing required FTP environment variables: FTP_SERVER, FTP_USERNAME, or FTP_PASSWORD.");
    process.exit(1);
  }

  // 1. Production Lead Protection: never upload data files over the live ones
  const distDataDir = path.resolve("dist", "api", "data");
  if (fs.existsSync(distDataDir)) {
    for (const f of fs.readdirSync(distDataDir)) {
      if (f !== "index.php" && f !== ".htaccess") {
        fs.rmSync(path.join(distDataDir, f), { recursive: true, force: true });
      }
    }
  }

  const client = new ftp.Client();
  client.ftp.timeout = 60000;

  // FTP over TLS by default, so the password and files are not sent in plain text.
  const allowPlaintext = process.env.FTP_ALLOW_PLAINTEXT === "true";
  const servername = process.env.FTP_TLS_SERVERNAME?.trim();

  try {
    const cleanHost = server.replace(/^ftp:\/\//, "").trim();
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        log(`Connecting to Hostinger FTP (${allowPlaintext ? "UNENCRYPTED" : "TLS"}) [Attempt ${attempt}/3]...`);
        await client.access({
          host: cleanHost,
          user: user.trim(),
          password: password.trim(),
          port: 21,
          secure: !allowPlaintext,
          ...(servername ? { secureOptions: { servername } } : {})
        });
        log("✅ Connected successfully to Hostinger FTP!");
        break;
      } catch (connErr) {
        log(`⚠️ Connection attempt ${attempt} failed: ${connErr.message}`);
        if (attempt < 3) {
          log("Waiting 5s before reconnecting...");
          await new Promise((res) => setTimeout(res, 5000));
        } else {
          throw connErr;
        }
      }
    }

    // Find the directory that contains domains/
    let rootPath = await client.pwd();
    try {
      await client.cd("..");
      const parentPwd = await client.pwd();
      const parentList = await client.list();
      if (parentList.some((f) => f.name === "domains")) {
        rootPath = parentPwd;
      }
    } catch (e) {
      log(`Cannot navigate up: ${e.message}`);
    }

    // Primary Hostinger docroot first; only fall back to public_html if primary fails
    const targets = [
      "domains/satyarthisolarsolution.in/public_html",
      "public_html"
    ];

    const distPath = path.resolve("dist");
    let deployed = false;

    for (const target of targets) {
      log(`\n🚀 Syncing dist/ to '${target}'...`);
      try {
        await client.cd(rootPath);
        await client.cd(target);
        const currentWorkingDir = await client.pwd();
        log(`📂 Confirmed working directory: '${currentWorkingDir}'`);

        const { uploaded, skipped } = await syncDirFast(client, distPath);
        log(`✅ Uploaded ${uploaded} file(s), skipped ${skipped} unchanged media file(s).`);

        const verifyList = await client.list();
        const indexFile = verifyList.find((f) => f.name === "index.html");
        if (indexFile) {
          log(`📄 Verified index.html: size=${indexFile.size} bytes, date=${indexFile.rawModifiedAt || indexFile.date}`);
        }
        deployed = true;
        break;
      } catch (err) {
        log(`⚠️ Target '${target}' failed: ${err.message}`);
      }
    }

    if (!deployed) {
      log("\n❌ Deployment failed for all targets.");
      process.exitCode = 1;
    } else {
      log("\n🎉 Fast deployment completed!");
    }
  } catch (err) {
    log(`❌ FTP Deployment Critical Error: ${err.message}`);
    process.exitCode = 1;
  } finally {
    client.close();
  }
}

deploy();

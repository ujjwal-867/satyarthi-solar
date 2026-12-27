import * as ftp from "basic-ftp";
import path from "path";
import fs from "fs";

// Logs go to the console only. Never write host, user or server listings to a file in the repo.
function log(msg) {
  console.log(msg);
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
  const servername = process.env.FTP_TLS_SERVERNAME?.trim(); // hostname on the server's certificate
  let failedTargets = 0;

  try {
    const cleanHost = server.replace(/^ftp:\/\//, "").trim();
    let connected = false;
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
        connected = true;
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

    // Hostinger Document Root:
    // satyarthisolarsolution.in is served directly from /domains/satyarthisolarsolution.in/public_html
    const targets = [
      "domains/satyarthisolarsolution.in/public_html",
      "public_html"
    ];

    const distPath = path.resolve("dist");

    for (const target of targets) {
      log(`\n------------------------------------------------------`);
      log(`🚀 Syncing dist/ to target: '${target}'...`);
      try {
        await client.cd(rootPath);
        await client.cd(target);
        const currentWorkingDir = await client.pwd();
        log(`📂 Confirmed working directory: '${currentWorkingDir}'`);

        await client.uploadFromDir(distPath);
        log(`✅ Successfully uploaded dist/ into '${currentWorkingDir}'!`);

        const verifyList = await client.list();
        const indexFile = verifyList.find((f) => f.name === "index.html");
        if (indexFile) {
          log(`📄 Verified index.html: size=${indexFile.size} bytes, date=${indexFile.rawModifiedAt || indexFile.date}`);
        }
      } catch (err) {
        failedTargets++;
        log(`⚠️ Error uploading to '${target}': ${err.message}`);
      }
    }

    if (failedTargets > 0) {
      log(`\n❌ Deployment failed for ${failedTargets} target(s).`);
      process.exitCode = 1;
    } else {
      log("\n🎉 Deployment completed across all targets!");
    }
  } catch (err) {
    log(`❌ FTP Deployment Critical Error: ${err.message}`);
    process.exitCode = 1;
  } finally {
    client.close();
  }
}

deploy();

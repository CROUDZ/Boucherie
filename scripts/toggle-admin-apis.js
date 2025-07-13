#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const action = process.argv[2]; // 'disable' ou 'enable'

const adminApiDir = path.join(process.cwd(), "src/app/api/admin");
const adminApiBackupDir = path.join(process.cwd(), "admin-apis-backup");

if (action === "disable") {
  console.log("🚫 Désactivation des API routes admin pour export statique...");

  if (fs.existsSync(adminApiDir)) {
    // Déplacer le dossier en dehors de src/app
    fs.renameSync(adminApiDir, adminApiBackupDir);
    console.log(
      "✅ API routes admin désactivées (déplacées dans /admin-apis-backup)",
    );
  } else {
    console.log("⚠️ Dossier API admin non trouvé");
  }
} else if (action === "enable") {
  console.log("✅ Réactivation des API routes admin...");

  if (fs.existsSync(adminApiBackupDir)) {
    // Remettre le dossier en place
    fs.renameSync(adminApiBackupDir, adminApiDir);
    console.log("✅ API routes admin réactivées");
  } else {
    console.log("⚠️ Dossier API admin de sauvegarde non trouvé");
  }
} else {
  console.log("Usage: node scripts/toggle-admin-apis.js [disable|enable]");
  process.exit(1);
}

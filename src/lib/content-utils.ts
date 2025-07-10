import { promises as fs } from "fs";
import path from "path";

export async function getContentData(filename: string) {
  try {
    // Valider le nom du fichier
    if (
      !filename.endsWith(".json") ||
      filename.includes("..") ||
      filename.includes("/")
    ) {
      throw new Error("Nom de fichier invalide");
    }

    const filePath = path.join(process.cwd(), "content", filename);
    const fileContent = await fs.readFile(filePath, "utf-8");
    return JSON.parse(fileContent);
  } catch (error) {
    console.error(`Erreur lors de la lecture du fichier ${filename}:`, error);
    return null;
  }
}

export async function getAllContentData() {
  const contentDir = path.join(process.cwd(), "content");
  const files = await fs.readdir(contentDir);
  const contentData: Record<string, unknown> = {};

  for (const file of files) {
    if (file.endsWith(".json")) {
      const data = await getContentData(file);
      if (data) {
        const key = file.replace(".json", "");
        contentData[key] = data;
      }
    }
  }

  return contentData;
}

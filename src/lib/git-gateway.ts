import { GitCommitRequest } from "@/types/admin";

class GitGatewayService {
  private baseUrl = "/.netlify/git";

  async commitFiles(request: GitCommitRequest, token: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/github/contents/batch`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: request.message,
          files: request.files.map((file) => ({
            path: file.path,
            content: btoa(unescape(encodeURIComponent(file.content))), // Encode en base64
            encoding: "base64",
          })),
        }),
      });

      if (!response.ok) {
        throw new Error(
          `Erreur Git Gateway: ${response.status} ${response.statusText}`,
        );
      }

      console.log("Fichiers committé avec succès");
    } catch (error) {
      console.error("Erreur lors du commit:", error);
      throw error;
    }
  }

  async updateContentFile(
    filename: string,
    content: Record<string, string>,
    token: string,
  ): Promise<void> {
    const contentString = JSON.stringify(content, null, 2);

    await this.commitFiles(
      {
        message: `Mise à jour du contenu: ${filename}`,
        files: [
          {
            path: `content/${filename}`,
            content: contentString,
          },
        ],
      },
      token,
    );
  }
}

export const gitGateway = new GitGatewayService();

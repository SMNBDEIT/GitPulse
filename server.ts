import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import fs from "fs";

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // API Route for GitHub proxy
  app.get("/api/github/repos/:username", async (req, res) => {
    const { username } = req.params;
    const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

    try {
      const headers: Record<string, string> = {
        "User-Agent": "GitPulse-App",
      };

      if (GITHUB_TOKEN) {
        headers["Authorization"] = `token ${GITHUB_TOKEN}`;
      }

      const response = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=100`, {
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json();
        return res.status(response.status).json(errorData);
      }

      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Error fetching from GitHub:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // API Route for User Info
  app.get("/api/github/user/:username", async (req, res) => {
    const { username } = req.params;
    const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

    try {
      const headers: Record<string, string> = {
        "User-Agent": "GitPulse-App",
      };

      if (GITHUB_TOKEN) {
        headers["Authorization"] = `token ${GITHUB_TOKEN}`;
      }

      const response = await fetch(`https://api.github.com/users/${username}`, {
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json();
        return res.status(response.status).json(errorData);
      }

      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Error fetching user from GitHub:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

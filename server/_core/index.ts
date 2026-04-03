import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);

  // Native REST GET /api/articles endpoint for dynamic category filtering
  app.get("/api/articles", async (req, res) => {
    try {
      const category = (req.query.category as string || "").toLowerCase();
      const now = Date.now();
      const mockArticles = [
        { id: 101, title: "Global Markets Rally as Central Banks Cut Interest Rates", content: "Investors saw unprecedented gains this morning as the Federal Reserve announced a surprising 50-basis-point rate cut, sparking a rally across all major global indexes.<br/><br/>The tech sector, which has been highly sensitive to borrowing costs, led the charge. Top fund managers predict a sustained bull run if inflation data continues to cool through the second quarter.", category: "Investor", publishedAt: new Date(now).toISOString() },
        { id: 102, title: "Venture Capital Hits Record High: Top 10 Emerging AI Startups Funded Today", content: "In a rapid deployment of capital, over $2.5 Billion was raised by early-stage AI startups in Silicon Valley and Bangalore just today.<br/><br/>Founders taking advantage of this new cycle emphasize that having a robust data moat and clear path to revenue are the definitive metrics investors are demanding in term sheets this quarter.", category: "Founder", publishedAt: new Date(now - 3600000).toISOString() }, // 1 hour ago
        { id: 103, title: "What Does the Interest Rate Cut Mean for Your Education Loans?", content: "With the central bank drastically slashing interest rates today, students across the country might finally see some relief.<br/><br/>Experts recommend that current college students holding floating-rate debt should consider refinancing immediately. Here is a step-by-step breakdown of how these macroeconomic policies directly affect your monthly bills and future financial planning out of university.", category: "Student", publishedAt: new Date(now - 7200000).toISOString() }, // 2 hours ago
        { id: 104, title: "Top 5 Mutual Funds Outperforming S&P 500 This Morning", content: "As markets open higher today, certain key index funds and actively managed portfolios are crushing the benchmarks.<br/><br/>Analysts suggest focusing on defensive dividend stocks combined with high-growth emerging tech. Here is a brief look into the ledgers of the best-performing funds this morning.", category: "Investor", publishedAt: new Date(now - 14400000).toISOString() }, // 4 hours ago
        { id: 105, title: "How to Build a Pitch Deck That Secures Series A Funding", content: "Securing Series A funding in today's competitive landscape requires more than just a good product. It demands a flawless, story-driven pitch deck.<br/><br/>We sat down with three top-tier venture capitalists this morning who shared exactly what makes a deck irresistible, highlighting concise financial modeling, unit economics, and team dynamics.", category: "Founder", publishedAt: new Date(now - 86400000).toISOString() }, // Yesterday
        { id: 106, title: "Internship Strategies 2026: Cracking Big Tech Interviews", content: "Summer 2026 internships are officially open, breaking the traditional recruitment cycles.<br/><br/>For students looking to break into Big Tech, mastering advanced data structures and understanding fundamental system design is no longer optional. Mentors advise focusing deeply on practical, real-world portfolio projects.", category: "Student", publishedAt: new Date(now - 18000000).toISOString() }, // 5 hours ago
        { id: 107, title: "Sustainable Energy Startups See a 400% Valuation Jump Today", content: "As global mandates on clean energy tighten, early-stage climate tech companies are seeing incredible valuation markups.<br/><br/>For founders looking to pivot, experts say the green energy infrastructure sector is the most lucrative space to enter right now.", category: "Founder", publishedAt: new Date(now - 3000000).toISOString() }, // 50 mins ago
        { id: 108, title: "Commodities Market Update: Gold Surges Past Resistance Levels", content: "Investors seeking safe-haven assets drove gold prices to new highs early this morning amid geopolitical uncertainties.<br/><br/>Portfolio managers are advising retail investors to allocate at least 5% of their portfolios to precious metals as a hedge against sudden market volatility.", category: "Investor", publishedAt: new Date(now - 5400000).toISOString() } // 1.5 hours ago
      ];

      const dbModule = await import("../db");
      const db = await dbModule.getDb();
      
      let result: any[] = [];
      if (db) {
        const { articles } = await import("../../drizzle/schema");
        const { like, or } = await import("drizzle-orm");
        if (!category) {
          result = await db.select().from(articles).limit(50);
        } else {
          result = await db.select().from(articles).where(
            or(
              like(articles.category, `%${category}%`),
              like(articles.profileTypes, `%${category}%`)
            )
          ).limit(50);
        }
      }

      // If DB returns empty, provide mock articles filtered by category
      if (result.length === 0) {
        if (!category) result = mockArticles;
        else result = mockArticles.filter(a => a.category.toLowerCase().includes(category));
      }
      
      return res.json(result);
    } catch (error) {
      console.error("[API] Failed to fetch articles:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // REST POST /api/chat endpoint for chatbot relevant to article
  app.post("/api/chat", async (req, res) => {
    try {
      const { question, articleContent } = req.body;
      if (!question) return res.status(400).json({ answer: "Please provide a question." });

      const { invokeLLM } = await import("./llm");
      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are a helpful assistant discussing a news article. Answer strictly based on the article." },
          { role: "user", content: `Article:\n${articleContent}\n\nQuestion: ${question}` }
        ]
      });

      const content = response.choices[0]?.message.content;
      return res.json({ answer: content || "No answer generated." });
    } catch (error) {
      console.error("[API] Chat error:", error);
      // Fallback answer if LLM fails (e.g. no valid API key)
      const genericAnswers = [
        "Based on the context, the article implies that this topic is highly relevant to current trends.",
        "That's a great question. The text focuses on the broader implications of these events.",
        "The author doesn't explicitly state all the details, but it highlights the key concepts."
      ];
      return res.json({ answer: "I experienced an error analyzing the text, but regarding your question: " + genericAnswers[Math.floor(Math.random()*genericAnswers.length)] });
    }
  });

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);

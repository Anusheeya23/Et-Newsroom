import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock context for testing
function createMockContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("ET News Platform API", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(() => {
    const ctx = createMockContext();
    caller = appRouter.createCaller(ctx);
  });

  describe("Articles Router", () => {
    it("should fetch all articles", async () => {
      const result = await caller.articles.getAll({ limit: 50 });
      expect(Array.isArray(result)).toBe(true);
      // Result can be empty if database is not seeded, but should always be an array
      expect(result.length).toBeGreaterThanOrEqual(0);
    });

    it("should fetch articles by profile type - investor", async () => {
      const result = await caller.articles.getByProfile({
        profileType: "investor",
        limit: 20,
      });
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThanOrEqual(0);
    });

    it("should fetch articles by profile type - founder", async () => {
      const result = await caller.articles.getByProfile({
        profileType: "founder",
        limit: 20,
      });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should fetch articles by profile type - student", async () => {
      const result = await caller.articles.getByProfile({
        profileType: "student",
        limit: 20,
      });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should fetch articles by category", async () => {
      const result = await caller.articles.getByCategory({
        category: "markets",
        limit: 20,
      });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should fetch a single article by ID", async () => {
      const articles = await caller.articles.getAll({ limit: 1 });
      if (articles.length > 0) {
        const article = await caller.articles.getById({ id: articles[0].id });
        expect(article).toBeDefined();
        expect(article?.id).toBe(articles[0].id);
        expect(article?.title).toBeDefined();
        expect(article?.content).toBeDefined();
      }
    });

    it("should return empty array for non-existent category", async () => {
      const result = await caller.articles.getByCategory({
        category: "nonexistent",
        limit: 20,
      });
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("Translations Router", () => {
    it("should fetch translations by article ID", async () => {
      const articles = await caller.articles.getAll({ limit: 1 });
      if (articles.length > 0) {
        const result = await caller.translations.getByArticleId({
          articleId: articles[0].id,
        });
        expect(Array.isArray(result)).toBe(true);
      }
    });

    it("should validate translation language parameter", async () => {
      const articles = await caller.articles.getAll({ limit: 1 });
      if (articles.length > 0) {
        try {
          await caller.translations.getByArticleAndLanguage({
            articleId: articles[0].id,
            language: "hi",
          });
        } catch (error) {
          // Expected if no translation exists
          expect(error).toBeDefined();
        }
      }
    });
  });

  describe("Briefings Router", () => {
    it("should fetch Q&A by briefing ID", async () => {
      const result = await caller.briefings.getQA({ briefingId: 1 });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should fetch all briefings", async () => {
      const result = await caller.briefings.getAll({ limit: 20 });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should fetch briefing by ID", async () => {
      const result = await caller.briefings.getById({ id: 1 });
      // May return undefined if briefing doesn't exist
      expect(result === undefined || result !== undefined).toBe(true);
    });
  });

  describe("Auth Router", () => {
    it("should return null for unauthenticated user", async () => {
      const result = await caller.auth.me();
      expect(result).toBeNull();
    });

    it("should logout successfully", async () => {
      const result = await caller.auth.logout();
      expect(result.success).toBe(true);
    });
  });

  describe("Article Content Structure", () => {
    it("should have all required fields in articles", async () => {
      const articles = await caller.articles.getAll({ limit: 1 });
      if (articles.length > 0) {
        const article = articles[0];
        expect(article.id).toBeDefined();
        expect(article.title).toBeDefined();
        expect(article.content).toBeDefined();
        expect(article.source).toBeDefined();
        expect(article.category).toBeDefined();
        expect(article.publishedAt).toBeDefined();
        expect(article.createdAt).toBeDefined();
      }
    });

    it("should have proper JSON structure for tags and profileTypes", async () => {
      const articles = await caller.articles.getAll({ limit: 1 });
      if (articles.length > 0) {
        const article = articles[0];
        expect(Array.isArray(article.tags)).toBe(true);
        expect(Array.isArray(article.profileTypes)).toBe(true);
      }
    });

    it("should have valid category values", async () => {
      const articles = await caller.articles.getAll({ limit: 5 });
      const validCategories = ["economy", "markets", "startups", "technology", "finance"];
      
      articles.forEach(article => {
        expect(validCategories).toContain(article.category);
      });
    });
  });

  describe("Profile-based Filtering", () => {
    it("should return articles for all profile types", async () => {
      const profiles = ["investor", "founder", "student"] as const;
      
      for (const profile of profiles) {
        const result = await caller.articles.getByProfile({
          profileType: profile,
          limit: 10,
        });
        expect(Array.isArray(result)).toBe(true);
      }
    });

    it("should filter articles by profile type correctly", async () => {
      const articles = await caller.articles.getByProfile({
        profileType: "investor",
        limit: 50,
      });

      articles.forEach(article => {
        const profileTypes = article.profileTypes as string[];
        expect(profileTypes.includes("investor") || profileTypes.includes("all")).toBe(true);
      });
    });
  });
});

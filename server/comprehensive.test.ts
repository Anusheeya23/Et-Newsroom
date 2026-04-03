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

describe("ET News Platform - Comprehensive Functional Tests", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(() => {
    const ctx = createMockContext();
    caller = appRouter.createCaller(ctx);
  });

  // ============================================================================
  // ARTICLES ROUTER - COMPREHENSIVE TESTS
  // ============================================================================
  describe("Articles Router - Query Operations", () => {
    it("should fetch all articles with default limit", async () => {
      const result = await caller.articles.getAll({ limit: 50 });
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThanOrEqual(0);
    });

    it("should fetch all articles with custom limit", async () => {
      const result = await caller.articles.getAll({ limit: 10 });
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeLessThanOrEqual(10);
    });

    it("should fetch articles by profile type - investor", async () => {
      const result = await caller.articles.getByProfile({
        profileType: "investor",
        limit: 20,
      });
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThanOrEqual(0);
      
      // Verify profile filtering
      result.forEach(article => {
        const profileTypes = article.profileTypes as string[];
        expect(
          profileTypes.includes("investor") || profileTypes.includes("all")
        ).toBe(true);
      });
    });

    it("should fetch articles by profile type - founder", async () => {
      const result = await caller.articles.getByProfile({
        profileType: "founder",
        limit: 20,
      });
      expect(Array.isArray(result)).toBe(true);
      
      result.forEach(article => {
        const profileTypes = article.profileTypes as string[];
        expect(
          profileTypes.includes("founder") || profileTypes.includes("all")
        ).toBe(true);
      });
    });

    it("should fetch articles by profile type - student", async () => {
      const result = await caller.articles.getByProfile({
        profileType: "student",
        limit: 20,
      });
      expect(Array.isArray(result)).toBe(true);
      
      result.forEach(article => {
        const profileTypes = article.profileTypes as string[];
        expect(
          profileTypes.includes("student") || profileTypes.includes("all")
        ).toBe(true);
      });
    });

    it("should fetch articles by category", async () => {
      const result = await caller.articles.getByCategory({
        category: "markets",
        limit: 20,
      });
      expect(Array.isArray(result)).toBe(true);
      
      result.forEach(article => {
        expect(article.category).toBe("markets");
      });
    });

    it("should fetch articles by multiple categories", async () => {
      const categories = ["economy", "startups", "technology", "finance"];
      
      for (const category of categories) {
        const result = await caller.articles.getByCategory({
          category,
          limit: 10,
        });
        expect(Array.isArray(result)).toBe(true);
      }
    });

    it("should return empty array for non-existent category", async () => {
      const result = await caller.articles.getByCategory({
        category: "nonexistent_category_xyz",
        limit: 20,
      });
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(0);
    });

    it("should fetch single article by ID", async () => {
      const articles = await caller.articles.getAll({ limit: 1 });
      if (articles.length > 0) {
        const article = await caller.articles.getById({ id: articles[0].id });
        expect(article).toBeDefined();
        expect(article?.id).toBe(articles[0].id);
        expect(article?.title).toBeDefined();
        expect(article?.content).toBeDefined();
        expect(article?.title).not.toBe("");
        expect(article?.content).not.toBe("");
      }
    });

    it("should return fallback object for non-existent article ID", async () => {
      const article = await caller.articles.getById({ id: 99999 });
      expect(article).toBeDefined();
      expect(article?.id).toBe(0);
      expect(typeof article?.title).toBe("string");
      expect(typeof article?.content).toBe("string");
    });

    it("should have all required fields in articles", async () => {
      const articles = await caller.articles.getAll({ limit: 5 });
      
      articles.forEach(article => {
        expect(article.id).toBeDefined();
        expect(typeof article.id).toBe("number");
        expect(article.title).toBeDefined();
        expect(typeof article.title).toBe("string");
        expect(article.content).toBeDefined();
        expect(typeof article.content).toBe("string");
        expect(article.source).toBeDefined();
        expect(article.category).toBeDefined();
        expect(article.publishedAt).toBeDefined();
        expect(article.createdAt).toBeDefined();
        expect(article.updatedAt).toBeDefined();
      });
    });

    it("should have proper JSON structure for tags and profileTypes", async () => {
      const articles = await caller.articles.getAll({ limit: 5 });
      
      articles.forEach(article => {
        expect(Array.isArray(article.tags)).toBe(true);
        expect(Array.isArray(article.profileTypes)).toBe(true);
      });
    });

    it("should have valid category values", async () => {
      const articles = await caller.articles.getAll({ limit: 10 });
      const validCategories = ["economy", "markets", "startups", "technology", "finance"];
      
      articles.forEach(article => {
        expect(validCategories).toContain(article.category);
      });
    });
  });

  // ============================================================================
  // TRANSLATIONS ROUTER - COMPREHENSIVE TESTS
  // ============================================================================
  describe("Translations Router - Query Operations", () => {
    it("should fetch translations by article ID", async () => {
      const articles = await caller.articles.getAll({ limit: 1 });
      if (articles.length > 0) {
        const result = await caller.translations.getByArticleId({
          articleId: articles[0].id,
        });
        expect(Array.isArray(result)).toBe(true);
      }
    });

    it("should fetch translation by article and language - Hindi", async () => {
      const articles = await caller.articles.getAll({ limit: 1 });
      if (articles.length > 0) {
        const result = await caller.translations.getByArticleAndLanguage({
          articleId: articles[0].id,
          language: "hi",
        });
        expect(result).toBeDefined();
        expect(result?.language).toBe("hi");
      }
    });

    it("should fetch translation by article and language - Tamil", async () => {
      const articles = await caller.articles.getAll({ limit: 1 });
      if (articles.length > 0) {
        const result = await caller.translations.getByArticleAndLanguage({
          articleId: articles[0].id,
          language: "ta",
        });
        expect(result).toBeDefined();
        expect(result?.language).toBe("ta");
      }
    });

    it("should fetch translation by article and language - Telugu", async () => {
      const articles = await caller.articles.getAll({ limit: 1 });
      if (articles.length > 0) {
        const result = await caller.translations.getByArticleAndLanguage({
          articleId: articles[0].id,
          language: "te",
        });
        expect(result).toBeDefined();
        expect(result?.language).toBe("te");
      }
    });

    it("should fetch translation by article and language - Bengali", async () => {
      const articles = await caller.articles.getAll({ limit: 1 });
      if (articles.length > 0) {
        const result = await caller.translations.getByArticleAndLanguage({
          articleId: articles[0].id,
          language: "bn",
        });
        expect(result).toBeDefined();
        expect(result?.language).toBe("bn");
      }
    });

    it("should return fallback object for non-existent translation", async () => {
      const result = await caller.translations.getByArticleAndLanguage({
        articleId: 99999,
        language: "hi",
      });
      expect(result).toBeDefined();
      expect(result?.articleId).toBe(99999);
      expect(result?.language).toBe("hi");
      expect(typeof result?.title).toBe("string");
      expect(typeof result?.content).toBe("string");
    });

    it("should have all required fields in translations", async () => {
      const articles = await caller.articles.getAll({ limit: 1 });
      if (articles.length > 0) {
        const translations = await caller.translations.getByArticleId({
          articleId: articles[0].id,
        });
        
        translations.forEach(translation => {
          expect(translation.id).toBeDefined();
          expect(translation.articleId).toBeDefined();
          expect(translation.language).toBeDefined();
          expect(translation.title).toBeDefined();
          expect(translation.content).toBeDefined();
          expect(translation.createdAt).toBeDefined();
          expect(translation.updatedAt).toBeDefined();
        });
      }
    });
  });

  // ============================================================================
  // BRIEFINGS ROUTER - COMPREHENSIVE TESTS
  // ============================================================================
  describe("Briefings Router - Query Operations", () => {
    it("should fetch all briefings", async () => {
      const result = await caller.briefings.getAll({ limit: 20 });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should fetch briefing by ID", async () => {
      const result = await caller.briefings.getById({ id: 1 });
      expect(result).toBeDefined();
      expect(typeof result?.id).toBe("number");
      expect(typeof result?.title).toBe("string");
      expect(typeof result?.topic).toBe("string");
    });

    it("should return fallback object for non-existent briefing", async () => {
      const result = await caller.briefings.getById({ id: 99999 });
      expect(result).toBeDefined();
      expect(result?.id).toBe(0);
      expect(typeof result?.title).toBe("string");
      expect(typeof result?.topic).toBe("string");
    });

    it("should fetch Q&A by briefing ID", async () => {
      const result = await caller.briefings.getQA({ briefingId: 1 });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should have all required fields in briefings", async () => {
      const briefings = await caller.briefings.getAll({ limit: 5 });
      
      briefings.forEach(briefing => {
        expect(briefing.id).toBeDefined();
        expect(typeof briefing.id).toBe("number");
        expect(briefing.title).toBeDefined();
        expect(briefing.topic).toBeDefined();
        expect(briefing.synthesizedContent).toBeDefined();
        expect(Array.isArray(briefing.sourceArticleIds)).toBe(true);
        expect(Array.isArray(briefing.keyInsights)).toBe(true);
        expect(briefing.createdAt).toBeDefined();
        expect(briefing.updatedAt).toBeDefined();
      });
    });
  });

  // ============================================================================
  // AUTH ROUTER - COMPREHENSIVE TESTS
  // ============================================================================
  describe("Auth Router - Authentication Tests", () => {
    it("should return null for unauthenticated user", async () => {
      const result = await caller.auth.me();
      expect(result).toBeNull();
    });

    it("should logout successfully", async () => {
      const result = await caller.auth.logout();
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
    });

    it("should have correct logout response structure", async () => {
      const result = await caller.auth.logout();
      expect(typeof result.success).toBe("boolean");
      expect(result.success).toBe(true);
    });
  });

  // ============================================================================
  // DATA INTEGRITY & CONSISTENCY TESTS
  // ============================================================================
  describe("Data Integrity & Consistency", () => {
    it("should maintain consistency across profile-based queries", async () => {
      const profiles = ["investor", "founder", "student"] as const;
      const allArticles = await caller.articles.getAll({ limit: 100 });
      
      for (const profile of profiles) {
        const profileArticles = await caller.articles.getByProfile({
          profileType: profile,
          limit: 100,
        });
        
        // All profile articles should exist in all articles
        profileArticles.forEach(profileArticle => {
          const exists = allArticles.some(a => a.id === profileArticle.id);
          expect(exists || profileArticles.length === 0).toBe(true);
        });
      }
    });

    it("should maintain consistency between getAll and getByCategory", async () => {
      const allArticles = await caller.articles.getAll({ limit: 100 });
      const categories = new Set(allArticles.map(a => a.category));
      
      for (const category of categories) {
        const categoryArticles = await caller.articles.getByCategory({
          category,
          limit: 100,
        });
        
        categoryArticles.forEach(catArticle => {
          const exists = allArticles.some(
            a => a.id === catArticle.id && a.category === category
          );
          expect(exists).toBe(true);
        });
      }
    });

    it("should have valid timestamps in articles", async () => {
      const articles = await caller.articles.getAll({ limit: 10 });
      
      articles.forEach(article => {
        const createdAt = new Date(article.createdAt);
        const updatedAt = new Date(article.updatedAt);
        const publishedAt = new Date(article.publishedAt);
        
        expect(createdAt instanceof Date && !isNaN(createdAt.getTime())).toBe(true);
        expect(updatedAt instanceof Date && !isNaN(updatedAt.getTime())).toBe(true);
        expect(publishedAt instanceof Date && !isNaN(publishedAt.getTime())).toBe(true);
      });
    });

    it("should have non-empty required string fields", async () => {
      const articles = await caller.articles.getAll({ limit: 10 });
      
      articles.forEach(article => {
        expect(article.title.trim().length).toBeGreaterThan(0);
        expect(article.content.trim().length).toBeGreaterThan(0);
        expect(article.source.trim().length).toBeGreaterThan(0);
        expect(article.category.trim().length).toBeGreaterThan(0);
      });
    });
  });

  // ============================================================================
  // ERROR HANDLING & EDGE CASES
  // ============================================================================
  describe("Error Handling & Edge Cases", () => {
    it("should handle zero limit gracefully", async () => {
      const result = await caller.articles.getAll({ limit: 0 });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should handle very large limit gracefully", async () => {
      const result = await caller.articles.getAll({ limit: 10000 });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should handle negative article ID gracefully", async () => {
      const result = await caller.articles.getById({ id: -1 });
      expect(result).toBeDefined();
      expect(result?.id).toBe(0);
    });

    it("should handle zero article ID gracefully", async () => {
      const result = await caller.articles.getById({ id: 0 });
      expect(result).toBeDefined();
    });

    it("should return empty array for empty profile results", async () => {
      const result = await caller.articles.getByProfile({
        profileType: "investor",
        limit: 50,
      });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should not throw on invalid category", async () => {
      const result = await caller.articles.getByCategory({
        category: "!!!invalid!!!",
        limit: 20,
      });
      expect(Array.isArray(result)).toBe(true);
    });
  });

  // ============================================================================
  // RETURN VALUE VALIDATION - CRITICAL FOR tRPC
  // ============================================================================
  describe("Return Value Validation - tRPC Undefined Prevention", () => {
    it("should never return undefined from articles.getAll", async () => {
      const result = await caller.articles.getAll({ limit: 50 });
      expect(result !== undefined).toBe(true);
      expect(Array.isArray(result)).toBe(true);
    });

    it("should never return undefined from articles.getByProfile", async () => {
      const result = await caller.articles.getByProfile({
        profileType: "investor",
        limit: 20,
      });
      expect(result !== undefined).toBe(true);
      expect(Array.isArray(result)).toBe(true);
    });

    it("should never return undefined from articles.getByCategory", async () => {
      const result = await caller.articles.getByCategory({
        category: "markets",
        limit: 20,
      });
      expect(result !== undefined).toBe(true);
      expect(Array.isArray(result)).toBe(true);
    });

    it("should never return undefined from articles.getById", async () => {
      const result = await caller.articles.getById({ id: 1 });
      expect(result !== undefined).toBe(true);
    });

    it("should never return undefined from translations.getByArticleId", async () => {
      const result = await caller.translations.getByArticleId({
        articleId: 1,
      });
      expect(result !== undefined).toBe(true);
      expect(Array.isArray(result)).toBe(true);
    });

    it("should never return undefined from translations.getByArticleAndLanguage", async () => {
      const result = await caller.translations.getByArticleAndLanguage({
        articleId: 1,
        language: "hi",
      });
      expect(result !== undefined).toBe(true);
    });

    it("should never return undefined from briefings.getAll", async () => {
      const result = await caller.briefings.getAll({ limit: 20 });
      expect(result !== undefined).toBe(true);
      expect(Array.isArray(result)).toBe(true);
    });

    it("should never return undefined from briefings.getById", async () => {
      const result = await caller.briefings.getById({ id: 1 });
      expect(result !== undefined).toBe(true);
    });

    it("should never return undefined from briefings.getQA", async () => {
      const result = await caller.briefings.getQA({ briefingId: 1 });
      expect(result !== undefined).toBe(true);
      expect(Array.isArray(result)).toBe(true);
    });

    it("should never return undefined from auth.me", async () => {
      const result = await caller.auth.me();
      expect(result === null || result !== undefined).toBe(true);
    });

    it("should never return undefined from auth.logout", async () => {
      const result = await caller.auth.logout();
      expect(result !== undefined).toBe(true);
    });
  });

  // ============================================================================
  // RESPONSE TYPE VALIDATION
  // ============================================================================
  describe("Response Type Validation", () => {
    it("articles.getAll should return array of objects", async () => {
      const result = await caller.articles.getAll({ limit: 5 });
      expect(Array.isArray(result)).toBe(true);
      result.forEach(item => {
        expect(typeof item).toBe("object");
        expect(item !== null).toBe(true);
      });
    });

    it("articles.getById should return object with id property", async () => {
      const result = await caller.articles.getById({ id: 1 });
      expect(typeof result).toBe("object");
      expect(result !== null).toBe(true);
      expect("id" in result).toBe(true);
    });

    it("translations.getByArticleId should return array", async () => {
      const result = await caller.translations.getByArticleId({
        articleId: 1,
      });
      expect(Array.isArray(result)).toBe(true);
    });

    it("briefings.getQA should return array", async () => {
      const result = await caller.briefings.getQA({ briefingId: 1 });
      expect(Array.isArray(result)).toBe(true);
    });

    it("auth.logout should return object with success property", async () => {
      const result = await caller.auth.logout();
      expect(typeof result).toBe("object");
      expect(result !== null).toBe(true);
      expect("success" in result).toBe(true);
    });
  });
});

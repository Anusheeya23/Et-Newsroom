import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, articles, translations, briefings, briefingQA } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return null;
  }

  try {
    const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get user by openId:", error);
    return null;
  }
}

// Article queries
export async function getArticlesByProfile(profileType: string, limit: number = 20) {
  const db = await getDb();
  if (!db) return [];

  try {
    const result = await db.select().from(articles).limit(limit);
    return result.filter(article => {
      const profileTypes = article.profileTypes as string[];
      return profileTypes.includes(profileType) || profileTypes.includes('all');
    });
  } catch (error) {
    console.error("[Database] Failed to get articles:", error);
    return [];
  }
}

export async function getArticlesByCategory(category: string, limit: number = 20) {
  const db = await getDb();
  if (!db) return [];

  try {
    const result = await db.select().from(articles).where(eq(articles.category, category)).limit(limit);
    return result;
  } catch (error) {
    console.error("[Database] Failed to get articles by category:", error);
    return [];
  }
}

export async function getArticleById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get article: database not available");
    return null;
  }

  try {
    const result = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get article:", error);
    return null;
  }
}

export async function getAllArticles(limit: number = 50) {
  const db = await getDb();
  if (!db) return [];

  try {
    const result = await db.select().from(articles).limit(limit);
    return result;
  } catch (error) {
    console.error("[Database] Failed to get all articles:", error);
    return [];
  }
}

// Translation queries
export async function getTranslationsByArticleAndLanguage(articleId: number, language: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get translation: database not available");
    return null;
  }

  try {
    const result = await db.select().from(translations)
      .where(and(eq(translations.articleId, articleId), eq(translations.language, language)))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get translation:", error);
    return null;
  }
}

export async function getTranslationsByArticleId(articleId: number) {
  const db = await getDb();
  if (!db) return [];

  try {
    const result = await db.select().from(translations).where(eq(translations.articleId, articleId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to get translations:", error);
    return [];
  }
}

// Briefing queries
export async function getBriefingById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get briefing: database not available");
    return null;
  }

  try {
    const result = await db.select().from(briefings).where(eq(briefings.id, id)).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get briefing:", error);
    return null;
  }
}

export async function getAllBriefings(limit: number = 20) {
  const db = await getDb();
  if (!db) return [];

  try {
    const result = await db.select().from(briefings).limit(limit);
    return result;
  } catch (error) {
    console.error("[Database] Failed to get briefings:", error);
    return [];
  }
}

export async function getBriefingQAByBriefingId(briefingId: number) {
  const db = await getDb();
  if (!db) return [];

  try {
    const result = await db.select().from(briefingQA).where(eq(briefingQA.briefingId, briefingId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to get briefing Q&A:", error);
    return [];
  }
}

export async function createBriefingQA(briefingId: number, question: string, answer: string) {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db.insert(briefingQA).values({
      briefingId,
      question,
      answer,
    });
    return result;
  } catch (error) {
    console.error("[Database] Failed to create briefing Q&A:", error);
    return null;
  }
}

import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Articles router
  articles: router({
    // Get articles by profile type (investor, founder, student)
    getByProfile: publicProcedure
      .input(z.object({
        profileType: z.enum(["investor", "founder", "student"]),
        limit: z.number().default(20),
      }))
      .query(async ({ input }) => {
        return await db.getArticlesByProfile(input.profileType, input.limit);
      }),

    // Get articles by category
    getByCategory: publicProcedure
      .input(z.object({
        category: z.string(),
        limit: z.number().default(20),
      }))
      .query(async ({ input }) => {
        return await db.getArticlesByCategory(input.category, input.limit);
      }),

    // Get single article by ID
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const article = await db.getArticleById(input.id);
        return article ?? {
          id: 0,
          title: "",
          content: "",
          summary: "",
          source: "",
          category: "",
          tags: [],
          profileTypes: [],
          imageUrl: "",
          publishedAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }),

    // Get all articles
    getAll: publicProcedure
      .input(z.object({ limit: z.number().default(50) }))
      .query(async ({ input }) => {
        return await db.getAllArticles(input.limit);
      }),
  }),

  // Translations router
  translations: router({
    // Get translation for an article in a specific language
    getByArticleAndLanguage: publicProcedure
      .input(z.object({
        articleId: z.number(),
        language: z.enum(["hi", "ta", "te", "bn", "en"]),
      }))
      .query(async ({ input }) => {
        const translation = await db.getTranslationsByArticleAndLanguage(input.articleId, input.language);
        return translation ?? {
          id: 0,
          articleId: input.articleId,
          language: input.language,
          title: "",
          content: "",
          culturalContext: "",
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }),

    // Get all translations for an article
    getByArticleId: publicProcedure
      .input(z.object({ articleId: z.number() }))
      .query(async ({ input }) => {
        return await db.getTranslationsByArticleId(input.articleId);
      }),

    // Translate an article to a specific language with cultural context
    translate: publicProcedure
      .input(z.object({
        articleId: z.number(),
        language: z.enum(["hi", "ta", "te", "bn"]),
        title: z.string(),
        content: z.string(),
      }))
      .mutation(async ({ input }) => {
        try {
          // Use LLM to translate with cultural context
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: `You are a business news translator specializing in translating English business news to ${input.language}. 
                Provide culturally adapted explanations with local context, not literal translation. 
                Preserve business terminology while making it accessible to local readers.
                Return JSON with fields: translatedTitle, translatedContent, culturalContext`,
              },
              {
                role: "user",
                content: `Translate this business article to ${input.language}:\n\nTitle: ${input.title}\n\nContent: ${input.content}`,
              },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "translation",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    translatedTitle: { type: "string" },
                    translatedContent: { type: "string" },
                    culturalContext: { type: "string" },
                  },
                  required: ["translatedTitle", "translatedContent", "culturalContext"],
                  additionalProperties: false,
                },
              },
            },
          });

          const content = response.choices[0]?.message.content;
          if (!content) throw new Error("No translation response");

          const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
          const parsed = JSON.parse(contentStr);
          return {
            articleId: input.articleId,
            language: input.language,
            title: parsed.translatedTitle,
            content: parsed.translatedContent,
            culturalContext: parsed.culturalContext,
          };
        } catch (error) {
          console.error("Translation error:", error);
          throw error;
        }
      }),
  }),

  // Briefings router
  briefings: router({
    // Get briefing by ID
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const briefing = await db.getBriefingById(input.id);
        return briefing ?? {
          id: 0,
          title: "",
          topic: "",
          synthesizedContent: "",
          sourceArticleIds: [],
          keyInsights: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }),

    // Get all briefings
    getAll: publicProcedure
      .input(z.object({ limit: z.number().default(20) }))
      .query(async ({ input }) => {
        return await db.getAllBriefings(input.limit);
      }),

    // Synthesize multiple articles into a briefing
    synthesize: publicProcedure
      .input(z.object({
        topic: z.string(),
        articleIds: z.array(z.number()),
      }))
      .mutation(async ({ input }) => {
        try {
          // Fetch articles
          const articleContents = await Promise.all(
            input.articleIds.map(id => db.getArticleById(id))
          );

          const validArticles = articleContents.filter((a) => a !== null) as NonNullable<typeof articleContents[0]>[];
          if (validArticles.length === 0) {
            throw new Error("No valid articles found");
          }

          // Use LLM to synthesize
          const articlesText = validArticles
            .map(a => `Title: ${a.title}\n\nContent: ${a.content}`)
            .join("\n\n---\n\n");

          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: `You are an expert business news analyst. Synthesize the following articles into a comprehensive briefing.
                Provide key insights, connections between articles, and important takeaways.
                Return JSON with fields: synthesizedContent (comprehensive briefing), keyInsights (array of 5-7 key points)`,
              },
              {
                role: "user",
                content: `Topic: ${input.topic}\n\nArticles:\n\n${articlesText}`,
              },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "briefing",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    synthesizedContent: { type: "string" },
                    keyInsights: { type: "array", items: { type: "string" } },
                  },
                  required: ["synthesizedContent", "keyInsights"],
                  additionalProperties: false,
                },
              },
            },
          });

          const content = response.choices[0]?.message.content;
          if (!content) throw new Error("No synthesis response");

          const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
          const parsed = JSON.parse(contentStr);
          return {
            topic: input.topic,
            synthesizedContent: parsed.synthesizedContent,
            sourceArticleIds: input.articleIds,
            keyInsights: parsed.keyInsights,
          };
        } catch (error) {
          console.error("Synthesis error:", error);
          throw error;
        }
      }),

    // Get Q&A for a briefing
    getQA: publicProcedure
      .input(z.object({ briefingId: z.number() }))
      .query(async ({ input }) => {
        return await db.getBriefingQAByBriefingId(input.briefingId);
      }),

    // Add a Q&A to a briefing
    addQA: publicProcedure
      .input(z.object({
        briefingId: z.number(),
        question: z.string(),
        briefingContent: z.string(),
      }))
      .mutation(async ({ input }) => {
        try {
          // Use LLM to generate answer based on briefing content
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: `You are a business news expert answering follow-up questions about a briefing.
                Provide clear, concise answers based on the briefing content.`,
              },
              {
                role: "user",
                content: `Briefing:\n\n${input.briefingContent}\n\nQuestion: ${input.question}`,
              },
            ],
          });

          const content = response.choices[0]?.message.content;
          const answer = typeof content === 'string' ? content : (typeof content === 'object' && content && 'text' in content ? (content as any).text : "");
          await db.createBriefingQA(input.briefingId, input.question, answer);

          return {
            question: input.question,
            answer,
          };
        } catch (error) {
          console.error("Q&A generation error:", error);
          throw error;
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;

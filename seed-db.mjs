import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const sampleArticles = [
  {
    title: "RBI Raises Interest Rates to Combat Inflation",
    content: "The Reserve Bank of India announced a 50 basis point increase in the repo rate to 6.5%, marking the latest effort to control persistent inflation. The decision comes as consumer price inflation remains above the RBI's tolerance band. Economists expect this move to impact borrowing costs across the economy, affecting everything from home loans to business credit. The rate hike is the fifth in the current tightening cycle, which began in May 2022.",
    summary: "RBI increases repo rate by 50 bps to 6.5% to combat inflation",
    source: "Economic Times",
    category: "economy",
    tags: ["RBI", "interest-rates", "inflation", "monetary-policy"],
    profileTypes: ["investor", "founder", "student"],
    publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Tech Startup Raises $50M Series B Funding",
    content: "A leading Indian fintech startup announced the completion of its Series B funding round, raising $50 million at a valuation of $250 million. The round was led by prominent Silicon Valley venture capital firms, with participation from existing investors. The company plans to use the funds to expand its product offerings, hire top talent, and accelerate its market penetration in Southeast Asia. The startup has grown its user base to over 2 million active users in just three years.",
    summary: "Indian fintech startup secures $50M Series B funding",
    source: "Economic Times",
    category: "startups",
    tags: ["funding", "fintech", "venture-capital", "startup"],
    profileTypes: ["founder", "investor"],
    publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Stock Market Hits All-Time High Amid Economic Recovery",
    content: "The Sensex reached a new all-time high of 72,500 points today, driven by strong corporate earnings and optimistic economic outlook. Banking stocks led the rally, with major lenders posting record profits in the latest quarter. Foreign institutional investors have been net buyers for the third consecutive month, bringing fresh capital into Indian markets. Analysts attribute the rally to improving corporate fundamentals and expectations of sustained economic growth.",
    summary: "Sensex hits all-time high as banking stocks surge",
    source: "Economic Times",
    category: "markets",
    tags: ["stock-market", "sensex", "banking", "investment"],
    profileTypes: ["investor", "student"],
    publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Understanding Mutual Funds: A Beginner's Guide",
    content: "Mutual funds are investment vehicles that pool money from multiple investors to purchase a diversified portfolio of stocks, bonds, or other securities. They are managed by professional fund managers who make investment decisions on behalf of the investors. There are various types of mutual funds including equity funds, debt funds, and balanced funds. Each type carries different levels of risk and potential returns. Beginners should understand their investment goals and risk tolerance before choosing a mutual fund.",
    summary: "Learn the basics of mutual fund investing",
    source: "Economic Times",
    category: "finance",
    tags: ["mutual-funds", "investment", "education", "finance-basics"],
    profileTypes: ["student", "investor"],
    publishedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
  },
  {
    title: "E-commerce Platform Launches AI-Powered Recommendation Engine",
    content: "A major Indian e-commerce platform has launched an advanced AI-powered recommendation engine that uses machine learning to personalize shopping experiences for users. The system analyzes browsing history, purchase patterns, and user preferences to suggest relevant products. Early tests show a 35% increase in conversion rates and 25% improvement in average order value. The platform plans to expand the technology to its mobile app and integrate it with its logistics network.",
    summary: "E-commerce platform deploys AI for personalized recommendations",
    source: "Economic Times",
    category: "technology",
    tags: ["AI", "e-commerce", "technology", "machine-learning"],
    profileTypes: ["founder", "investor", "student"],
    publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Government Announces New Startup Policy with Tax Benefits",
    content: "The government unveiled a comprehensive startup policy offering significant tax incentives and regulatory benefits to encourage entrepreneurship. Startups meeting certain criteria will receive a 100% tax exemption on profits for the first three years of operation. Additionally, the policy streamlines the registration process and provides access to government-backed funding. Industry experts believe this move could accelerate the creation of new businesses and job opportunities across the country.",
    summary: "New startup policy offers tax exemptions and regulatory benefits",
    source: "Economic Times",
    category: "startups",
    tags: ["government-policy", "startup", "tax-benefits", "regulation"],
    profileTypes: ["founder", "student"],
    publishedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Union Budget 2024: Key Highlights and Economic Impact",
    content: "The Union Budget 2024 focuses on infrastructure development, digital transformation, and social welfare programs. The government has allocated substantial funds for renewable energy projects, railway modernization, and rural development. Key tax changes include adjustments to income tax slabs and increased deductions for certain investments. Economists predict the budget will support GDP growth of 6.5-7% in the fiscal year. The emphasis on infrastructure spending is expected to create employment opportunities and boost long-term economic growth.",
    summary: "Union Budget 2024 emphasizes infrastructure and digital transformation",
    source: "Economic Times",
    category: "economy",
    tags: ["budget", "government", "fiscal-policy", "economy"],
    profileTypes: ["investor", "founder", "student"],
    publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  },
  {
    title: "How to Build a Diversified Investment Portfolio",
    content: "A well-diversified portfolio is essential for managing risk and achieving long-term financial goals. Diversification involves spreading investments across different asset classes such as stocks, bonds, real estate, and commodities. The key is to allocate assets based on your risk tolerance, investment horizon, and financial objectives. A common approach is the 60-30-10 rule: 60% stocks for growth, 30% bonds for stability, and 10% alternative investments. Regular rebalancing ensures your portfolio maintains the desired asset allocation.",
    summary: "Essential guide to building a diversified investment portfolio",
    source: "Economic Times",
    category: "finance",
    tags: ["portfolio", "investment-strategy", "diversification", "finance"],
    profileTypes: ["investor", "student"],
    publishedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Cryptocurrency Regulation Framework Announced",
    content: "The government announced a comprehensive regulatory framework for cryptocurrency trading and usage. The framework establishes guidelines for crypto exchanges, wallet providers, and trading platforms. Key provisions include mandatory KYC requirements, transaction reporting, and anti-money laundering measures. The framework aims to protect consumers while enabling innovation in blockchain technology. Industry stakeholders have largely welcomed the clarity, though some have raised concerns about implementation timelines.",
    summary: "Government unveils cryptocurrency regulation framework",
    source: "Economic Times",
    category: "technology",
    tags: ["cryptocurrency", "regulation", "blockchain", "fintech"],
    profileTypes: ["investor", "founder", "student"],
    publishedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Foreign Direct Investment Reaches Record Levels",
    content: "India attracted $85 billion in foreign direct investment during the fiscal year, marking the highest level in over a decade. Key sectors attracting FDI include information technology, renewable energy, and manufacturing. Major multinational corporations have announced plans to expand operations in India, citing favorable business environment and skilled workforce. The government's focus on infrastructure development and regulatory reforms has contributed to increased investor confidence. Analysts expect FDI to continue growing as India positions itself as an alternative to China for global manufacturing.",
    summary: "FDI reaches record $85 billion amid investor confidence",
    source: "Economic Times",
    category: "economy",
    tags: ["FDI", "investment", "economy", "business"],
    profileTypes: ["investor", "founder"],
    publishedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
  },
];

async function seedDatabase() {
  try {
    const connection = await mysql.createConnection(process.env.DATABASE_URL);
    
    console.log("Seeding database with sample articles...");
    
    for (const article of sampleArticles) {
      const query = `
        INSERT INTO articles (
          title, content, summary, source, category, tags, profileTypes, publishedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      await connection.execute(query, [
        article.title,
        article.content,
        article.summary,
        article.source,
        article.category,
        JSON.stringify(article.tags),
        JSON.stringify(article.profileTypes),
        article.publishedAt,
      ]);
      
      console.log(`✓ Inserted: ${article.title}`);
    }
    
    console.log("\n✓ Database seeding completed successfully!");
    await connection.end();
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

type ProfileType = "investor" | "founder" | "student";

type Article = {
  id: number;
  title: string;
  content: string;
  category: string;
  imageUrl?: string;
  publishedAt?: string;
  summary?: string;
};

const profileConfigs: Record<ProfileType, { title: string; description: string }> = {
  investor: {
    title: "The Investor's Ledger",
    description: "Portfolio-relevant stories and market insights",
  },
  founder: {
    title: "The Founder's Gazette",
    description: "Funding news, competitor moves, and growth strategies",
  },
  student: {
    title: "The Student's Herald",
    description: "Explainer-first content and educational insights",
  },
};

const categories = ["all", "markets", "startups", "technology", "economy", "finance"];

export default function Home() {
  const [selectedProfile, setSelectedProfile] = useState<ProfileType | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);

  // 🔥 Fetch from Supabase
  const fetchArticles = async (profile: string = "all") => {
    setLoading(true);

    let query = supabase.from("articles").select("*");

    if (profile !== "all") {
      query = query.eq("category", profile);
    }

    const { data, error } = await query;

    console.log("DATA:", data);
    console.log("ERROR:", error);

    if (!error && data) {
      setArticles(data);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  // 🔥 Filter for UI category tabs
  const filteredArticles =
    selectedCategory === "all"
      ? articles
      : articles.filter((a) => a.category === selectedCategory);

  // 📰 PROFILE SELECTION PAGE
  if (!selectedProfile) {
    return (
      <div className="min-h-screen bg-[#f1efe9] text-gray-900 font-serif pb-16">
        <div className="border-b-4 border-double border-gray-800 py-8 mb-12 text-center bg-[#fdfcfa]">
          <h1 className="text-5xl md:text-7xl font-extrabold uppercase">
            The Daily Chronicle
          </h1>
          <div className="mt-2 text-sm italic text-gray-600 border-t border-b border-gray-300 py-1 inline-block px-12 uppercase tracking-widest font-bold">
            EST. 2026 • Your Personalized Business Newsroom
          </div>
        </div>

        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {Object.entries(profileConfigs).map(([profileType, config]) => (
              <div
                key={profileType}
                className="cursor-pointer border-2 border-gray-800 p-8 text-center hover:bg-gray-900 hover:text-white"
                onClick={() => {
                  setSelectedProfile(profileType as ProfileType);
                  fetchArticles(profileType); // 🔥 IMPORTANT
                }}
              >
                <h3 className="text-xl font-bold mb-2">{config.title}</h3>
                <p>{config.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 📰 MAIN NEWS PAGE
  return (
    <div className="min-h-screen bg-[#f1efe9] text-gray-900 font-serif">
      <div className="container mx-auto px-4 max-w-6xl py-12">
        <h1 className="text-3xl font-bold mb-4">
          {profileConfigs[selectedProfile].title}
        </h1>

        <button onClick={() => setSelectedProfile(null)}>
          Change Profile
        </button>

        {/* CATEGORY FILTER */}
        <div className="mt-6 mb-6 flex gap-2 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className="border px-3 py-1"
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ARTICLES */}
        {loading ? (
          <Loader2 className="animate-spin" />
        ) : filteredArticles.length === 0 ? (
          <p>No articles found</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// 📰 CARD COMPONENT
function ArticleCard({ article }: { article: Article }) {
  return (
    <div className="border p-4 bg-white">
      <h2 className="text-xl font-bold">{article.title}</h2>
      <p>{article.content}</p>
      <small>{article.category}</small>
    </div>
  );
}
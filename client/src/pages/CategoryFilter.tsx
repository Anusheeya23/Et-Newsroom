import { useState } from "react";
import { Loader2, MessageSquare, ArrowLeft, Send } from "lucide-react";

interface Article {
  id: number;
  title: string;
  content: string;
  category: string;
  publishedAt: string;
}

interface ChatMessage {
  role: "user" | "bot";
  text: string;
}

export default function CategoryFilter() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  
  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  const fetchArticles = async (category: string) => {
    setActiveCategory(category);
    setSelectedArticle(null);
    setLoading(true);
    try {
      const response = await fetch(`/api/articles?category=${encodeURIComponent(category)}`);
      const data = await response.json();
      if (Array.isArray(data)) setArticles(data);
      else setArticles([]);
    } catch (error) {
      console.error("Failed to fetch articles:", error);
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  const handleArticleClick = (article: Article) => {
    setSelectedArticle(article);
    setChatMessages([{ role: "bot", text: "Hello! I am your AI reading assistant. Ask me anything about this article." }]);
  };

  const handleAskChatbot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedArticle) return;
    
    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setChatInput("");
    setChatLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userMsg, articleContent: selectedArticle.content })
      });
      const data = await res.json();
      setChatMessages(prev => [...prev, { role: "bot", text: data.answer }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: "bot", text: "Error connecting to AI. Please try again." }]);
    } finally {
      setChatLoading(false);
    }
  };

  const categories = ["Student", "Investor", "Founder"];

  return (
    <div className="min-h-screen bg-[#f1efe9] text-gray-900 font-serif pb-16">
      {/* Newspaper Header */}
      <div className="border-b-4 border-double border-gray-800 py-8 mb-8 text-center bg-[#fdfcfa]">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight uppercase" style={{ fontFamily: "'Playfair Display', Times, serif" }}>
          The Daily Chronicle
        </h1>
        <div className="mt-2 text-sm italic text-gray-600 border-t border-b border-gray-300 py-1 inline-block px-12 uppercase tracking-widest">
          EST. 2026 • AI-Powered News • Filter By Category
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-5xl">
        {!selectedArticle ? (
          <>
            {/* Categories Navigation */}
            <div className="flex justify-center gap-6 mb-12">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => fetchArticles(cat)}
                  className={`px-8 py-2 border-2 text-lg font-bold transition-all uppercase tracking-wider ${
                    activeCategory === cat 
                      ? "bg-gray-900 text-white border-gray-900 shadow-md" 
                      : "bg-[#fdfcfa] text-gray-800 hover:bg-gray-100 border-gray-400"
                  }`}
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Articles List */}
            <div className="space-y-8">
              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-10 h-10 animate-spin text-gray-500" />
                </div>
              ) : articles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {articles.map((article) => (
                    <article 
                      key={article.id} 
                      onClick={() => handleArticleClick(article)}
                      className="bg-[#fdfcfa] p-6 border border-gray-300 cursor-pointer hover:shadow-lg transition-all group flex flex-col justify-between"
                    >
                      <div>
                        <div className="text-xs uppercase font-bold tracking-widest text-gray-500 mb-2 border-b border-gray-200 pb-2">
                          {article.category} • {new Date(article.publishedAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                        </div>
                        <h2 className="text-2xl font-bold mb-4 leading-tight group-hover:text-amber-800 transition-colors" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                          {article.title}
                        </h2>
                        <p className="text-gray-700 leading-relaxed text-sm mb-4 line-clamp-4">
                          {article.content.replace(/<[^>]*>?/gm, '')}
                        </p>
                      </div>
                      <div className="text-amber-800 text-sm font-bold uppercase tracking-widest border-t border-gray-200 pt-3">
                        Read Full Story »
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                activeCategory && (
                  <div className="text-center py-16 text-gray-500 italic text-xl border border-dashed border-gray-400">
                    No articles found for "{activeCategory}".
                  </div>
                )
              )}
            </div>
          </>
        ) : (
          /* Detailed Article & Chatbot View */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-[#fdfcfa] p-8 md:p-12 border border-gray-300 shadow-sm relative">
              <button 
                onClick={() => setSelectedArticle(null)}
                className="absolute top-4 left-4 flex items-center text-gray-500 hover:text-gray-900 transition-colors text-sm uppercase font-bold tracking-widest"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Back
              </button>
              
              <div className="mt-8 text-sm uppercase font-bold tracking-widest text-gray-500 mb-6 border-b-2 border-gray-800 pb-2">
                {selectedArticle.category} • Published {new Date(selectedArticle.publishedAt).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </div>
              
              <h1 className="text-4xl md:text-5xl font-extrabold mb-8 leading-tight" style={{ fontFamily: "'Playfair Display', Times, serif" }}>
                {selectedArticle.title}
              </h1>
              
              <div 
                className="text-lg text-gray-800 leading-loose prose prose-amber max-w-none first-letter:text-7xl first-letter:font-bold first-letter:mr-3 first-letter:float-left first-letter:text-gray-900" 
                style={{ fontFamily: "Georgia, serif" }}
                dangerouslySetInnerHTML={{ __html: selectedArticle.content }}
              />
            </div>

            {/* Chatbot Sidebar */}
            <div className="bg-[#fdfcfa] border border-gray-300 shadow-sm flex flex-col h-[600px] sticky top-24">
              <div className="bg-gray-900 text-white p-4 font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                <MessageSquare className="w-5 h-5" /> AI Article Assistant
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 bg-opacity-50">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] p-3 text-sm ${
                      msg.role === "user" 
                        ? "bg-gray-800 text-white rounded-l-lg rounded-br-lg" 
                        : "bg-white border border-gray-300 shadow-sm rounded-r-lg rounded-bl-lg text-gray-800 font-serif leading-relaxed"
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-gray-300 shadow-sm rounded-r-lg rounded-bl-lg p-3">
                      <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleAskChatbot} className="p-3 border-t border-gray-300 bg-white">
                <div className="flex items-center gap-2">
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask a question about this..."
                    className="flex-1 px-3 py-2 border border-gray-300 font-sans text-sm focus:outline-none focus:border-amber-700 bg-[#fdfcfa]"
                    disabled={chatLoading}
                  />
                  <button 
                    type="submit" 
                    disabled={chatLoading || !chatInput.trim()}
                    className="p-2 bg-gray-900 text-white hover:bg-gray-800 disabled:bg-gray-400 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

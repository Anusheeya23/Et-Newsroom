import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Loader2, Send, Lightbulb, BookOpen } from "lucide-react";
import { Streamdown } from "streamdown";
import { Checkbox } from "@/components/ui/checkbox";

export default function NewsNavigator() {
  const [selectedArticleIds, setSelectedArticleIds] = useState<number[]>([]);
  const [topic, setTopic] = useState<string>("");
  const [briefingData, setBriefingData] = useState<any>(null);
  const [qaHistory, setQaHistory] = useState<Array<{ question: string; answer: string }>>([]);
  const [newQuestion, setNewQuestion] = useState<string>("");

  // Fetch all articles
  const articlesQuery = trpc.articles.getAll.useQuery({ limit: 50 });

  // Synthesize briefing mutation
  const synthesizeMutation = trpc.briefings.synthesize.useMutation({
    onSuccess: (data) => {
      setBriefingData(data);
      setQaHistory([]);
    },
  });

  // Add Q&A mutation
  const addQAMutation = trpc.briefings.addQA.useMutation({
    onSuccess: (data) => {
      setQaHistory([...qaHistory, data]);
      setNewQuestion("");
    },
  });

  const handleSelectArticle = (articleId: number) => {
    setSelectedArticleIds(prev =>
      prev.includes(articleId)
        ? prev.filter(id => id !== articleId)
        : [...prev, articleId]
    );
  };

  const handleSynthesizeBriefing = () => {
    if (selectedArticleIds.length === 0 || !topic.trim()) {
      alert("Please select at least one article and enter a topic");
      return;
    }

    synthesizeMutation.mutate({
      topic: topic.trim(),
      articleIds: selectedArticleIds,
    });
  };

  const handleAskQuestion = () => {
    if (!newQuestion.trim() || !briefingData) return;

    addQAMutation.mutate({
      briefingId: 1, // Using dummy ID since we're not storing in DB yet
      question: newQuestion.trim(),
      briefingContent: briefingData.synthesizedContent,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Lightbulb className="w-8 h-8 text-slate-900" />
            <h1 className="text-3xl font-bold text-slate-900">
              News Navigator
            </h1>
          </div>
          <p className="text-slate-600">
            Interactive AI-powered intelligence briefings that synthesize multiple articles into explorable documents
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Article Selection Panel */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="text-lg">Select Articles</CardTitle>
                <CardDescription>
                  Choose {selectedArticleIds.length} article(s)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-2">
                    Briefing Topic
                  </label>
                  <Input
                    placeholder="e.g., Union Budget 2024"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {articlesQuery.isLoading ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                    </div>
                  ) : articlesQuery.data && articlesQuery.data.length > 0 ? (
                    articlesQuery.data.map(article => (
                      <div
                        key={article.id}
                        className="flex items-start gap-3 p-2 rounded-lg hover:bg-slate-100 cursor-pointer"
                        onClick={() => handleSelectArticle(article.id)}
                      >
                        <Checkbox
                          checked={selectedArticleIds.includes(article.id)}
                          onCheckedChange={() => handleSelectArticle(article.id)}
                          className="mt-1"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-2">{article.title}</p>
                          <p className="text-xs text-slate-500 mt-1">{article.category}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">No articles available</p>
                  )}
                </div>

                <Button
                  onClick={handleSynthesizeBriefing}
                  disabled={synthesizeMutation.isPending || selectedArticleIds.length === 0 || !topic.trim()}
                  className="w-full"
                >
                  {synthesizeMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating Briefing...
                    </>
                  ) : (
                    "Create Briefing"
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Briefing Display */}
          <div className="lg:col-span-2">
            {briefingData ? (
              <div className="space-y-4">
                {/* Briefing Header */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-2xl">{briefingData.topic}</CardTitle>
                    <CardDescription>
                      Synthesized from {briefingData.sourceArticleIds.length} article(s)
                    </CardDescription>
                  </CardHeader>
                </Card>

                {/* Key Insights */}
                {briefingData.keyInsights && briefingData.keyInsights.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Lightbulb className="w-5 h-5" />
                        Key Insights
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {briefingData.keyInsights.map((insight: string, idx: number) => (
                          <li key={idx} className="flex gap-3">
                            <span className="text-blue-600 font-semibold flex-shrink-0">•</span>
                            <span className="text-slate-700">{insight}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Synthesized Content */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Comprehensive Briefing</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm max-w-none">
                      <Streamdown>{briefingData.synthesizedContent}</Streamdown>
                    </div>
                  </CardContent>
                </Card>

                {/* Q&A Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BookOpen className="w-5 h-5" />
                      Ask Questions
                    </CardTitle>
                    <CardDescription>
                      Explore the briefing with follow-up questions
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Q&A History */}
                    {qaHistory.length > 0 && (
                      <div className="space-y-4 mb-4 max-h-64 overflow-y-auto">
                        {qaHistory.map((qa, idx) => (
                          <div key={idx} className="space-y-2">
                            <div className="bg-blue-50 p-3 rounded-lg">
                              <p className="text-sm font-medium text-blue-900">Q: {qa.question}</p>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-lg">
                              <p className="text-sm text-slate-700">A: {qa.answer}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Question Input */}
                    <div className="flex gap-2">
                      <Input
                        placeholder="Ask a follow-up question..."
                        value={newQuestion}
                        onChange={(e) => setNewQuestion(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleAskQuestion();
                          }
                        }}
                        disabled={addQAMutation.isPending}
                      />
                      <Button
                        onClick={handleAskQuestion}
                        disabled={addQAMutation.isPending || !newQuestion.trim()}
                        size="icon"
                      >
                        {addQAMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card className="h-full flex items-center justify-center min-h-96">
                <div className="text-center">
                  <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">Select articles and create a briefing to get started</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Globe } from "lucide-react";
import { Streamdown } from "streamdown";

type Language = "hi" | "ta" | "te" | "bn" | "en";

const languageConfigs: Record<Language, { name: string; flag: string }> = {
  en: { name: "English", flag: "🇬🇧" },
  hi: { name: "Hindi", flag: "🇮🇳" },
  ta: { name: "Tamil", flag: "🇮🇳" },
  te: { name: "Telugu", flag: "🇮🇳" },
  bn: { name: "Bengali", flag: "🇮🇳" },
};

export default function Translation() {
  const [selectedLanguage, setSelectedLanguage] = useState<Language>("en");
  const [selectedArticleId, setSelectedArticleId] = useState<number | null>(null);
  const [translatedContent, setTranslatedContent] = useState<any>(null);

  // Fetch all articles
  const articlesQuery = trpc.articles.getAll.useQuery({ limit: 50 });

  // Fetch translation for selected article
  const translationQuery = trpc.translations.getByArticleAndLanguage.useQuery(
    selectedArticleId && selectedLanguage !== "en"
      ? { articleId: selectedArticleId, language: selectedLanguage }
      : { articleId: -1, language: "en" },
    { enabled: !!selectedArticleId && selectedLanguage !== "en" }
  );

  // Translate mutation
  const translateMutation = trpc.translations.translate.useMutation({
    onSuccess: (data) => {
      setTranslatedContent(data);
    },
  });

  const handleTranslate = async (articleId: number) => {
    const article = articlesQuery.data?.find(a => a.id === articleId);
    if (!article || selectedLanguage === "en") return;

    translateMutation.mutate({
      articleId,
      language: selectedLanguage,
      title: article.title,
      content: article.content,
    });
  };

  const selectedArticle = articlesQuery.data?.find(a => a.id === selectedArticleId);
  const displayContent = translatedContent || (selectedLanguage === "en" ? selectedArticle : translationQuery.data);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Globe className="w-8 h-8 text-slate-900" />
            <h1 className="text-3xl font-bold text-slate-900">
              Vernacular Business News Engine
            </h1>
          </div>
          <p className="text-slate-600">
            Real-time translation with cultural adaptation for Hindi, Tamil, Telugu, and Bengali
          </p>
        </div>

        {/* Language Selection */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">Select Language</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={selectedLanguage} onValueChange={(value) => setSelectedLanguage(value as Language)}>
              <TabsList className="grid grid-cols-5 w-full">
                {(Object.entries(languageConfigs) as Array<[Language, typeof languageConfigs[Language]]>).map(
                  ([lang, config]) => (
                    <TabsTrigger key={lang} value={lang} className="flex items-center gap-2">
                      <span>{config.flag}</span>
                      <span className="hidden sm:inline">{config.name}</span>
                    </TabsTrigger>
                  )
                )}
              </TabsList>
            </Tabs>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Articles List */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Articles</CardTitle>
                <CardDescription>Select an article to translate</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {articlesQuery.isLoading ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                    </div>
                  ) : articlesQuery.data && articlesQuery.data.length > 0 ? (
                    articlesQuery.data.map(article => (
                      <div
                        key={article.id}
                        onClick={() => setSelectedArticleId(article.id)}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedArticleId === article.id
                            ? "bg-blue-100 border-2 border-blue-500"
                            : "bg-slate-100 hover:bg-slate-200 border border-slate-200"
                        }`}
                      >
                        <p className="text-sm font-medium line-clamp-2">{article.title}</p>
                        <p className="text-xs text-slate-500 mt-1">{article.category}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">No articles available</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Translation Display */}
          <div className="lg:col-span-2">
            {selectedArticleId && selectedArticle ? (
              <div className="space-y-4">
                {selectedLanguage !== "en" && !displayContent && (
                  <Button
                    onClick={() => handleTranslate(selectedArticleId)}
                    disabled={translateMutation.isPending}
                    className="w-full"
                  >
                    {translateMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Translating...
                      </>
                    ) : (
                      "Translate to " + languageConfigs[selectedLanguage].name
                    )}
                  </Button>
                )}

                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-xl">
                          {displayContent?.title || selectedArticle.title}
                        </CardTitle>
                        <CardDescription className="mt-2">
                          {languageConfigs[selectedLanguage].name} • {selectedArticle.source}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary" className="capitalize">
                        {selectedArticle.category}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="prose prose-sm max-w-none">
                      <Streamdown>
                        {displayContent?.content || selectedArticle.content}
                      </Streamdown>
                    </div>

                    {displayContent?.culturalContext && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h3 className="font-semibold text-sm text-blue-900 mb-2">
                          Cultural Context
                        </h3>
                        <p className="text-sm text-blue-800">
                          {displayContent.culturalContext}
                        </p>
                      </div>
                    )}

                    <div className="text-xs text-slate-500 pt-4 border-t">
                      Published: {new Date(selectedArticle.publishedAt).toLocaleString()}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card className="h-full flex items-center justify-center min-h-96">
                <div className="text-center">
                  <Globe className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">Select an article to view translation</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

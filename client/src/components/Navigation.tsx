import { Link } from "wouter";
import { Newspaper, Globe, Lightbulb } from "lucide-react";

export default function Navigation() {
  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-slate-900 hover:text-blue-600 transition-colors">
            <Newspaper className="w-6 h-6" />
            My ET
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-2 md:gap-4">

            <Link href="/" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-700 hover:text-slate-900">
              <Newspaper className="w-4 h-4" />
              <span className="hidden sm:inline text-sm font-medium">Newsroom</span>
            </Link>

            <Link href="/translation" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-700 hover:text-slate-900">
              <Globe className="w-4 h-4" />
              <span className="hidden sm:inline text-sm font-medium">Translate</span>
            </Link>

            <Link href="/news-navigator" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-700 hover:text-slate-900">
              <Lightbulb className="w-4 h-4" />
              <span className="hidden sm:inline text-sm font-medium">Navigator</span>
            </Link>

            <Link href="/category" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-700 hover:text-slate-900">
              <Globe className="w-4 h-4" />
              <span className="hidden sm:inline text-sm font-medium">Categories</span>
            </Link>

          </div>
        </div>
      </div>
    </nav>
  );
}
"use client";
import { useState, useEffect } from "react";

interface Item { id: string; text: string; votes: number; }
interface Category { id: string; title: string; emoji: string; color: string; items: Item[]; }

const uid = () => Math.random().toString(36).slice(2, 9);
const KEY = "retro-board-data";

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([
    { id: uid(), title: "What went well", emoji: "🟢", color: "border-green-500", items: [] },
    { id: uid(), title: "What could improve", emoji: "🟡", color: "border-yellow-500", items: [] },
    { id: uid(), title: "Action items", emoji: "🔵", color: "border-blue-500", items: [] },
  ]);

  useEffect(() => { const s = localStorage.getItem(KEY); if (s) setCategories(JSON.parse(s)); }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(categories)); }, [categories]);

  const addItem = (catId: string) => {
    const text = prompt("Add item:");
    if (!text) return;
    setCategories(categories.map((c) => c.id === catId ? { ...c, items: [...c.items, { id: uid(), text, votes: 0 }] } : c));
  };

  const vote = (catId: string, itemId: string) => {
    setCategories(categories.map((c) => c.id === catId ? { ...c, items: c.items.map((i) => i.id === itemId ? { ...i, votes: i.votes + 1 } : i) } : c));
  };

  const removeItem = (catId: string, itemId: string) => {
    setCategories(categories.map((c) => c.id === catId ? { ...c, items: c.items.filter((i) => i.id !== itemId) } : c));
  };

  const reset = () => { if (confirm("Clear all items?")) setCategories(categories.map((c) => ({ ...c, items: [] }))); };

  const exportMd = () => {
    let md = "# Sprint Retrospective\n\n";
    for (const cat of categories) {
      md += `## ${cat.emoji} ${cat.title}\n`;
      const sorted = [...cat.items].sort((a, b) => b.votes - a.votes);
      for (const item of sorted) md += `- ${item.text} (${item.votes} votes)\n`;
      md += "\n";
    }
    navigator.clipboard.writeText(md);
    alert("Copied!");
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">🔄 Retro Board</h1>
        <div className="flex gap-2">
          <button onClick={exportMd} className="bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded-lg text-sm">📋 Export</button>
          <button onClick={reset} className="bg-red-600/20 text-red-400 px-3 py-2 rounded-lg text-sm">Clear All</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <div key={cat.id} className={`bg-gray-900 rounded-xl border-t-4 ${cat.color}`}>
            <div className="p-4 border-b border-gray-800">
              <h2 className="font-semibold">{cat.emoji} {cat.title}</h2>
              <span className="text-xs text-gray-500">{cat.items.length} items</span>
            </div>
            <div className="p-3 space-y-2 min-h-[200px]">
              {[...cat.items].sort((a, b) => b.votes - a.votes).map((item) => (
                <div key={item.id} className="bg-gray-800 rounded-lg p-3 flex items-start gap-2">
                  <button onClick={() => vote(cat.id, item.id)} className="bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded text-xs mt-0.5">
                    👍 {item.votes}
                  </button>
                  <span className="flex-1 text-sm">{item.text}</span>
                  <button onClick={() => removeItem(cat.id, item.id)} className="text-gray-600 hover:text-red-400 text-xs">×</button>
                </div>
              ))}
            </div>
            <button onClick={() => addItem(cat.id)} className="w-full py-3 text-sm text-gray-500 hover:text-white hover:bg-gray-800/50 rounded-b-xl">
              + Add Item
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}

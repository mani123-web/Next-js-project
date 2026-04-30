"use client";

import { useState,useEffect } from "react";

type ChatMessage = {
  question: string;
  answer: string;
};
type Props = {
  docId: string;
};

export default function AskAI({ docId }: Props) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
useEffect(() => {
    if (!docId) return;
    fetch(`/api/ai/ask?docId=${docId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.chatHistory)) {
          setHistory(data.chatHistory);
        }
      })
      .catch(console.error);
  }, [docId]);

  const askAI = async () => {
    if (!question.trim()) return;

    try {
      setLoading(true);
      setAnswer("");

      const res = await fetch("/api/ai/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          docId,
          question,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "AI failed");
      }

      setAnswer(data.answer);
      //update history after getting response 
      setHistory((prev) => [{ question, answer: data.answer }, ...prev]);
    } catch (err) {
      console.error(err);
      alert("AI failed ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-3 w-full">
      <input
        type="text"
        placeholder="Ask something from document..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        className="w-full px-2 py-1 text-xs bg-white/5 border border-white/20 rounded-xl outline-none"
      />

      <button
        onClick={askAI}
        disabled={loading}
        className="mt-3 w-full text-xs px-2 py-1 bg-blue-500/20 border border-blue-500/30 rounded-xl hover:bg-blue-500/30 disabled:opacity-50"
      >
        {loading ? "Asking..." : "Ask AI"}
      </button>

      {/** Chat History */}
      <div className="mt-3 space-y-2 max-h-40 overflow-y-auto">
        {history.map((h, i) => (
          <div key={i} className="text-xs bg-white/5 p-2 rounded">
            <p className="text-blue-300">Q: {h.question}</p>
            <p className="text-white/80">A: {h.answer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

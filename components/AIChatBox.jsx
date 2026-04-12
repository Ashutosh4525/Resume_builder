"use client";
import { useState } from "react";

export default function AIChatBox({ onGenerate }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);

    const res = await fetch("/api/ai/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    const data = await res.json();

    if (data.success) {
      onGenerate(data.data); // 🔥 send to parent
    } else {
      console.error(data.error);
    }

    setLoading(false);
  };

  return (
    <div className="p-4 border rounded mb-4">
      <textarea
        placeholder="Describe your experience..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full border p-2"
      />

      <button
        onClick={handleGenerate}
        className="bg-purple-600 text-white px-4 py-2 mt-2"
      >
        {loading ? "Generating..." : "Generate Resume"}
      </button>
    </div>
  );
}
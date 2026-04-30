export const generateSummary = async (text: string): Promise<string> => {
  if (!text || text.trim().length === 0) {
    throw new Error("No content to summarize");
  }

  const baseURL = process.env.OLLAMA_HOST ?? "http://localhost:11434";
  const model = process.env.OLLAMA_MODEL ?? "llama3.2";

  const trimmedText = text.slice(0, 12_000);

  const response = await fetch(`${baseURL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      stream: false,
      messages: [
        {
          role: "system",
          content:
            "You are a document summarizer. Summarize documents clearly and concisely using bullet points. Each bullet point should be a complete, meaningful sentence. Focus on key facts, main ideas, and important conclusions.",
        },
        {
          role: "user",
          content: `Summarize this document:\n\n${trimmedText}`,
        },
      ],
      options: {
        num_predict: 1000,
      },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Ollama request failed (${response.status}): ${err}`);
  }

  const data = await response.json();
  const out = data?.message?.content?.trim();
  if (!out) throw new Error("Ollama returned an empty summary");

  return out;
};

//ask question feature implementation start
export const askQuestion = async (
  context: string,
  question: string,
): Promise<string> => {
  if (!context || !question) {
    throw new Error("Missing context or question");
  }

  const baseURL = process.env.OLLAMA_HOST ?? "http://localhost:11434";
  const model = process.env.OLLAMA_MODEL ?? "llama3.2";

  const trimmedContext = context.slice(0, 12000);

  const response = await fetch(`${baseURL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      stream: false,
      messages: [
        {
          role: "system",
          content:
            "You are an AI assistant that answers questions ONLY from the given document. If answer is not present, say 'Not found in document'.",
        },
        {
          role: "user",
          content: `Document:\n${trimmedContext}\n\nQuestion:\n${question}`,
        },
      ],
      options: {
        num_predict: 500,
      },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Ollama failed: ${err}`);
  }

  const data = await response.json();
  const answer = data?.message?.content?.trim();

  if (!answer) throw new Error("Empty response");

  return answer;
};

//ask question feature implemenetation end

//generate tags implementation start
export const generateTags = async (text: string): Promise<string[]> => {
  const baseURL = process.env.OLLAMA_HOST ?? "http://localhost:11434";
  const model = process.env.OLLAMA_MODEL ?? "llama3.2";

  const res = await fetch(`${baseURL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      stream: false,
      messages: [
        {
          role: "system",
          content:
            "Extract exactly 5 relevant tags from the document. Return ONLY a comma-separated list of clean tags. No explanation. No sentences. Use full words, not abbreviations.",
        },
        {
          role: "user",
          content: text.slice(0, 5000),
        },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error("Ollama tag generation failed");
  }

  const data = await res.json();

  const raw = data?.message?.content?.trim();
  if (!raw) throw new Error("No tags generated");

  // ✅ CLEAN RESPONSE (VERY IMPORTANT)
  const tags = raw
    .replace(/\n/g, "")                 // remove new lines
    .replace(/[^a-zA-Z0-9, ]/g, "")     // remove weird chars
    .split(",")
    .map((t: string) => t.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 5);                      // ensure max 5

  return tags;
};

//generate tags implementation end

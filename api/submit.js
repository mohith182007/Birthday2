// Vercel serverless function: receives quiz answers and/or a wish, then emails them via Resend.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { friend, answers, wish } = req.body || {};
  const hasAnswers = Array.isArray(answers) && answers.length > 0;
  const hasWish = typeof wish === "string" && wish.trim().length > 0;

  if (!hasAnswers && !hasWish) {
    return res.status(400).json({ error: "Nothing to send" });
  }

  const parts = [];
  if (hasAnswers) {
    parts.push(
      answers.map((a, i) => `${i + 1}. ${a.question}\n   Answer: ${a.answer}`).join("\n\n")
    );
  }
  if (hasWish) {
    parts.push(`Her wish:\n${wish.trim().slice(0, 300)}`);
  }

  const subject = hasAnswers
    ? `Quiz answers from ${friend || "your friend"}`
    : `Wish from ${friend || "your friend"}`;

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Birthday Page <onboarding@resend.dev>",
      to: [process.env.TO_EMAIL],
      subject,
      text: parts.join("\n\n"),
    }),
  });

  if (!r.ok) {
    return res.status(500).json({ error: "Email failed" });
  }
  return res.status(200).json({ ok: true });
}

// Vercel serverless function: receives quiz answers and emails them via Resend.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { friend, answers } = req.body || {};
  if (!Array.isArray(answers)) {
    return res.status(400).json({ error: "Invalid data" });
  }

  const body = answers
    .map((a, i) => `${i + 1}. ${a.question}\n   Answer: ${a.answer}`)
    .join("\n\n");

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Birthday Page <onboarding@resend.dev>",
      to: [process.env.TO_EMAIL],
      subject: `Quiz answers from ${friend || "your friend"}`,
      text: body || "No answers received",
    }),
  });

  if (!r.ok) {
    return res.status(500).json({ error: "Email failed" });
  }
  return res.status(200).json({ ok: true });
}

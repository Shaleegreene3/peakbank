export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const { email, code } = await req.json();
  if (!email || !code) {
    return Response.json({ error: "email and code required" }, { status: 400 });
  }

  const apiKey = Netlify.env.get("RESEND_API_KEY");
  if (!apiKey) {
    // Demo mode: return the code so the frontend can show it
    return Response.json({ 
      success: true, 
      demo: true, 
      message: "Email service not configured. Code: " + code 
    });
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Peak Bank <noreply@crystalcleargrants.org>",
        to: email,
        subject: "Your Peak Bank verification code",
        html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
            <h2>Verify your email</h2>
            <p>Your Peak Bank verification code is:</p>
            <p style="font-size: 32px; font-weight: bold; letter-spacing: 4px; color: #0060F0;">${code}</p>
            <p>This code expires in 10 minutes.</p>
            <p style="color: #666; font-size: 12px;">If you didn’t request this, you can ignore this email.</p>
          </div>
        `,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return Response.json({ error: data.message || "Failed to send email" }, { status: 400 });
    }

    return Response.json({ success: true });
  } catch (err) {
    return Response.json({ error: "Email send failed" }, { status: 500 });
  }
};

export const config = {
  path: "/api/send-verification",
};

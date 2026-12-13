async function sendTelegramMessage(text: string) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    throw new Error(
      "Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in the server environment.",
    );
  }

  const response = await fetch(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true,
      }),
      cache: "no-store",
    },
  );
  const result = (await response.json().catch(() => null)) as {
    ok?: boolean;
    description?: string;
  } | null;
  if (!response.ok || result?.ok !== true) {
    throw new Error(
      result?.description || `Telegram API returned ${response.status}.`,
    );
  }
}

export async function sendAdminTelegramOrderAlert(orderCode: string) {
  await sendTelegramMessage(
    `New paid order received\nOrder ID: ${orderCode}\nOpen the admin Orders page to view delivery details.`,
  );
  console.info("Telegram order alert sent:", orderCode);
}

export async function sendAdminTelegramTestAlert() {
  await sendTelegramMessage(
    "✅ Telegram connection test successful. Order alerts are ready.",
  );
}

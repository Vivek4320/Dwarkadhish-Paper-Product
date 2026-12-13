export async function sendAdminTelegramOrderAlert(orderCode: string) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.warn(
      "Telegram order alerts are disabled: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is missing.",
    );
    return;
  }

  const response = await fetch(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: `New paid order received\nOrder ID: ${orderCode}\nOpen the admin Orders page to view delivery details.`,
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

  console.info("Telegram order alert sent:", orderCode);
}

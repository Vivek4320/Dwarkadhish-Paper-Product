declare module "web-push" {
  export type PushSubscription = {
    endpoint: string;
    expirationTime?: number | null;
    keys: { p256dh: string; auth: string };
  };

  export type VapidDetails = {
    subject: string;
    publicKey: string;
    privateKey: string;
  };

  export function setVapidDetails(
    subject: string,
    publicKey: string,
    privateKey: string,
  ): void;

  export function sendNotification(
    subscription: PushSubscription,
    payload?: string | null,
    options?: {
      TTL?: number;
      urgency?: "very-low" | "low" | "normal" | "high";
      contentEncoding?: "aesgcm" | "aes128gcm";
    },
  ): Promise<{ statusCode: number; body?: string }>;
}

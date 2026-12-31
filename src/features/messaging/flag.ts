export type WhatsAppProviderName = 'meta' | 'twilio';

export function whatsappProviderName(): WhatsAppProviderName {
  return process.env.WHATSAPP_PROVIDER === 'twilio' ? 'twilio' : 'meta';
}

export function whatsappChannelEnabled(): boolean {
  if (process.env.WHATSAPP_CHANNEL_ENABLED !== 'true') return false;
  if (whatsappProviderName() === 'twilio') {
    return Boolean(
      process.env.TWILIO_ACCOUNT_SID &&
        process.env.TWILIO_AUTH_TOKEN &&
        process.env.TWILIO_WHATSAPP_FROM &&
        process.env.TWILIO_AUTH_TOKEN
    );
  }
  return Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID && process.env.WHATSAPP_APP_SECRET);
}

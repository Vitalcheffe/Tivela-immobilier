# Canal WhatsApp Tivela

Le canal reste **désactivé** tant que `WHATSAPP_CHANNEL_ENABLED` n’est pas `true` **et** que les clés du provider choisi ne sont pas présentes. Le webhook refuse alors le traitement métier (ACK 200 seulement si la signature est valide).

## Feature flag

| Variable | Valeur |
|---|---|
| `WHATSAPP_CHANNEL_ENABLED` | `true` pour activer |
| `WHATSAPP_PROVIDER` | `meta` (défaut) ou `twilio` |

## Meta WhatsApp Cloud API

À créer dans [Meta for Developers](https://developers.facebook.com/) → WhatsApp → API Setup.

| Variable | Où la trouver |
|---|---|
| `WHATSAPP_VERIFY_TOKEN` | Chaîne que vous inventez, identique dans le webhook Meta |
| `WHATSAPP_APP_SECRET` | App Secret de l’app Meta |
| `WHATSAPP_TOKEN` | Token permanent (System User) |
| `WHATSAPP_PHONE_ID` | Phone number ID |

Callback URL : `https://tivela.ma/api/whatsapp/webhook`  
Champs : `messages`.

## Twilio

| Variable | Rôle |
|---|---|
| `TWILIO_ACCOUNT_SID` | SID du compte |
| `TWILIO_AUTH_TOKEN` | Token, aussi utilisé pour `X-Twilio-Signature` |
| `TWILIO_WHATSAPP_FROM` | `whatsapp:+212…` du sender |
| `TWILIO_TEMPLATE_TIVELA_LEAD_ALERT` | Content SID du template lead |
| `TWILIO_TEMPLATE_TIVELA_VISIT_CONFIRM` | Content SID confirmation visite |
| `TWILIO_TEMPLATE_TIVELA_VISIT_REMINDER` | Content SID rappel visite |
| `TWILIO_TEMPLATE_TIVELA_WEEKLY_RECO` | Content SID recommandations |

Webhook Twilio : `https://tivela.ma/api/whatsapp/webhook` (POST `application/x-www-form-urlencoded`).

## Templates Meta à faire approuver

Créer ces templates (FR, EN, AR) dans WhatsApp Manager. Catégorie **UTILITY**.

1. `tivela_lead_alert` — `Nouveau lead Tivela {{1}} — score {{2}}. {{3}}`
2. `tivela_visit_confirm` — `Visite confirmée le {{1}} pour {{2}}.`
3. `tivela_visit_reminder` — `Rappel : visite Tivela demain {{1}}.`
4. `tivela_weekly_reco` — `Sélection Tivela : {{1}}`

Les messages de session (réponse dans les 24 h après un message entrant) n’utilisent pas de template.

## AI Gateway

En production Vercel, l’AI SDK s’authentifie par OIDC. Ne pas définir `AI_GATEWAY_API_KEY` en prod. Le modèle par défaut est `openai/gpt-4o-mini` (`ASSISTANT_LLM_MODEL` / `CATALOG_LLM_MODEL`).

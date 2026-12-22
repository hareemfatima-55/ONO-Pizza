# ONO ordering bot demo: website chat + WhatsApp + Chatwoot + n8n (free, local)

Customers order pizza by chatting, on the ONO Pizza website (chat bubble) or on WhatsApp. The order lands on the ONO admin dashboard, in Chatwoot, and on your own WhatsApp.

```
customer (website bubble or WhatsApp)
   > Chatwoot  (staff see every conversation)
   > n8n       (relays each message)
   > ONO Pizza server /api/bot/chat  (Gemini AI talks; the server checks the menu and prices)
   < reply goes back through Chatwoot to the customer
   + new order: saved in the ONO database (admin dashboard, tagged "Chat order")
              + private "NEW ORDER" note in the Chatwoot conversation
              + WhatsApp message to the owner's phone
```

The AI only talks. When the customer says yes to the summary, the server places the order through the same price check as the website checkout, so the AI cannot invent prices or items.

## Setup (one script, run it again whenever the files change)

1. Docker Desktop must be running ("Engine running").
2. Copy this folder next to your `ono-pizza-mern` folder (or pass `-PizzaClient`, see below).
3. Copy the files from `ono-pizza-order-bot-update.zip` into your `ono-pizza-mern` folder (keep the sub-folders).
4. Open PowerShell in this folder and run:
   ```
   Set-ExecutionPolicy -Scope Process Bypass
   .\setup.ps1 -PizzaClient "C:\path\to\ono-pizza-mern\client"
   ```
5. It asks for: your ngrok authtoken (first time only), your email (first time only), **your own WhatsApp number** for order alerts (optional), and a **Gemini API key** (optional, free from https://aistudio.google.com/apikey). The Gemini key is saved only in the ONO Pizza `server\.env`. Paste keys only into the script, never into a chat.
6. It then starts everything, creates the Chatwoot account, the website chat, the WhatsApp inbox, the access token and the webhook, loads the bot into n8n, and writes the settings into the ONO Pizza `.env` files. It prints DONE with a short list of what is left.

## What is left by hand (the script prints this too)

1. **n8n:** open http://localhost:5678, create the owner account, and check the workflow **ONO ordering bot** is Published/Active.
2. **ONO Pizza:** stop and start `npm run dev` so the site and server read the new settings. If Windows asks whether Node.js may use the network, choose **Allow** (Docker reaches your server on port 5000).
3. **WhatsApp (spare SIM):**
   - Put the spare SIM in a phone and set up WhatsApp on it first.
   - Open http://localhost:3001/dashboard (user `admin`, password = `WAHA_DASHBOARD_PASSWORD` in `.env`).
   - Start the session named `default`. A QR code appears.
   - On the phone: WhatsApp > Linked devices > Link a device > scan the QR. Wait until the session says WORKING.
   - In PowerShell run `.\connect-waha.ps1`. It links WAHA to the "ONO WhatsApp" inbox in Chatwoot.
4. Test from another phone: send `hi` to the spare SIM's number.

## Try the full order flow

1. Website: open the site, click the chat bubble (left side), say "I want a large Crown Crust pizza". Or open `chat-test.html`.
2. The bot asks size, pickup or delivery, branch, name and phone, shows a summary with the total, and asks to confirm. Say yes.
3. It replies with the order number. Now check:
   - **ONO admin dashboard** (http://localhost:5173/admin/login): the order appears within 5 seconds, tagged **Chat order**.
   - **Chatwoot** (your ngrok address): the conversation has a private note starting "NEW ORDER from chat".
   - **Your WhatsApp**: a message "New ONO Pizza order #..." (only if you gave your number and WhatsApp is linked).

## Be careful with the spare SIM

WAHA uses WhatsApp Web's unofficial link, so WhatsApp can restrict or ban the number. Use a number you can afford to lose. Only talk to people who message it first (teacher, friends who agreed). Never send bulk or promotional messages. Keep the phone charged and online, because the link works through it.

## Demo day

- The ONO Pizza server and site must be running on your laptop, plus Docker. Laptop plugged in and never sleeping.
- Start everything 15 minutes early and do one test order. Record a 2-minute screen video as a backup.
- A teacher on another device cannot open `localhost`, but WhatsApp works for them (they message the spare SIM). Staff dashboards are shown on your screen.
- Stop afterwards with `docker compose stop` (data stays).

## Troubleshooting

- **Bot says "team member will reply shortly" every time:** the ONO server cannot reach Gemini or has no key. Check `GEMINI_API_KEY` in `server\.env`, restart the server, and read the server window for a line starting `Bot chat failed`. A wrong model name is fixed by setting `GEMINI_MODEL` in `server\.env`.
- **No reply at all:** n8n workflow not Published, or the server is not running. Open n8n > Executions: a red node tells you where it stopped. If "Ask ONO bot" fails, the server on port 5000 is not reachable from Docker (check the Windows firewall prompt).
- **Order not on the dashboard:** the dashboard refreshes every 5 seconds. Confirm the bot replied with an order number.
- **WhatsApp messages do not appear in Chatwoot:** session must be WORKING, and `.\connect-waha.ps1` must have succeeded.
- **No bubble on the website:** restart the site after the script, wait a few seconds, and open the ngrok address once ("Visit Site").
- **Script stops with a message:** send me the last lines of its output.
- **Start over:** `docker compose down -v` deletes all data (also delete `chatwoot-login.txt` and `chatwoot-info.json`), then run `.\setup.ps1` again.

## Notes

- `.env`, `chatwoot-login.txt` and `chatwoot-info.json` hold keys and passwords for this local stack. Do not share or commit them.
- Use only test conversations. Free Gemini may use your chats to improve Google's products.

## Owner mode, accept/reject and "needs a person" alerts

The owner WhatsApp number(s) go in `OWNER_WHATSAPP` in both `.env` files (this folder and the ONO Pizza `server\.env`).

- Every new chat order sends the owner a WhatsApp message ending with `Reply ACCEPT <code> or REJECT <code>`. ACCEPT marks the order Preparing and tells the customer; REJECT cancels it (add a reason after the code) and tells the customer.
- When a customer asks for a refund, complains or wants a person, the owner gets a WhatsApp message with the reason, what the customer wrote, and a link to the Chatwoot conversation.
- From the owner's phone: `sales today`, `sales yesterday`, `sales week`, `sales month`, `orders today`, `help`.
- After changing the workflow file or `docker-compose.yml`, run `.\update-workflow.ps1`.


## Chat follows the signed-in customer

- The chat bubble belongs to whoever is signed in on the ONO site. When someone logs out or a different customer logs in, the bubble is reset and starts a fresh chat, so nobody sees another customer's messages.
- A signed-in customer is identified to Chatwoot (name), and the site saves their name, phone and selected branch on the Chatwoot contact. n8n reads them ("Get contact" step) and passes them to the bot, which offers that branch, name and number first. They are only suggestions: the customer can change them and must still confirm the order.
- Keep "Enforce user identity validation" switched off on the website inbox (the default), because the site does not send an identity hash.

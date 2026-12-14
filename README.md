# 🪔 Vyas Family Griha Pravesh & Housewarming Invitation

A festive, royal Indian-themed digital invitation for **The Vyas Family's Griha Pravesh (Housewarming Celebration)** at their new home in Jamnagar, Gujarat.

> **Date:** Sunday, 27th December 2026  
> **Time:** Satyanarayan Puja at 4:00 PM IST • Dinner at 8:30 PM IST  
> **Venue:** Vraj Bhumi 2, Lal Vadi, Marketing Yard Road, Plot No-53, Jamnagar, Gujarat - 361001  
> **Hosted by:** The Vyas Family • Dwarkesh Hing Supplying Co. • Jamnagar, Gujarat

---

## ✨ Features

- 🏰 **Royal Haveli Gates Entrance** — Animated grand gate opening with marigold toran
- 🕯️ **Interactive Virtual Diya** — Light a brass diya and illuminate the rangoli
- 📿 **Blessings Wall** — Guests can leave warm wishes for the new home
- ⏳ **Live Countdown Timer** — Counting down to the auspicious evening
- 📍 **Venue & Directions** — Google Maps integration + copy address
- 📝 **RSVP Form** — Digital guest pass with WhatsApp sharing
- 🎵 **Soothing Raag Melody** — Background Indian classical music (Tone.js)
- 🎉 **Festive Sprinklers** — Golden sparkles & marigold petal showers
- 📱 **Mobile-Responsive** — Beautiful on all devices

---

## 🚀 How to Use

1. Open `vyas_family_griha_pravesh_invitation (1).html` in any modern web browser.
2. Tap **"Tap to Open the Gates"** to begin the experience.
3. Explore the timings, light a diya, leave a blessing, and RSVP.

No build step or server required — it's a single-file, standalone HTML invitation.

---

## 📂 Project Structure

```
vyas_family_griha_pravesh_invitation (1).html  # Main invitation (single HTML file)
README.md                                       # This file
```

---

## 🔐 Host Dashboard PIN (Security)

The Host Responses Dashboard is PIN-protected. For security:

- The PIN is **never stored in the browser code** (`index.html` or any frontend asset). Viewing page source will not reveal it.
- PIN verification happens **server-side** in `api/verify-pin.js`, which compares the entered PIN against the `HOST_DASHBOARD_PIN` environment variable.
- A successful verification sets an `HttpOnly` session cookie (inaccessible to JavaScript) and failed attempts trigger a temporary lockout (brute-force protection).

### Setting / changing the PIN

1. In Vercel, go to **Project settings → Environment Variables**.
2. Add (or edit) the variable `HOST_DASHBOARD_PIN` to a 4–8 digit PIN of your choice (currently set to `7880` in your local `.env`).
3. Redeploy the site. Changing the environment variable immediately changes the dashboard PIN — no code change needed.

**Never commit the PIN to git.** Add nothing to `.env` files in the repository.

### Why this matters

The previous implementation hardcoded the PIN (`2026`) directly in `index.html`, so anyone who viewed the page source (or opened the browser console) could read it or bypass the gate entirely. With server-side verification, the secret never leaves the server.

## 🙏 About

This invitation was lovingly created for **The Vyas Family** to celebrate their new home and Griha Pravesh ceremony in Jamnagar, Gujarat. We eagerly await your warm presence and blessings.

**The Vyas Family • Dwarkesh Hing Supplying Co. • Jamnagar, Gujarat**

---

*Shree Ganeshaya Namah 🪔*
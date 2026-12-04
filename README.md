# 🏆 Discord Tournament & Matchmaking Bot

Automated Discord bot built with **Node.js** and **discord.js (v14)** to organize esports tournaments, manage team registrations, generate fair random matchups, and publish custom embed announcements using modern Slash Commands.

## ✨ Key Features

* **Team Roster Management:** Register, view, and remove participating teams dynamically.
* **Fair Random Matchmaking:** Implements the **Fisher-Yates shuffle algorithm** to generate unbiased random pairings without mutating the registered roster.
* **Custom Embed Announcements:** Allows server admins to send rich embeds with custom titles, hex colors, messages, and image attachments.
* **24/7 Uptime Ready:** Includes an integrated **Express.js** HTTP server for external health-check pings (e.g., UptimeRobot).

## 🛠️ Slash Commands

* **`/registrar`** (`equipo`) — Registers a new team into the tournament roster.
* **`/verequipos`** — Displays the numbered list of all registered teams.
* **`/eliminar`** (`equipo`) — Removes a specific team from the tournament.
* **`/emparejar`** — Randomly shuffles registered teams and publishes the matchups.
* **`/customembed`** (`canal`, `titulo`, `color`, `mensaje`, `imagen`) — Sends a custom rich embed message to a target channel.

## ⚙️ Tech Stack

* **Runtime:** Node.js
* **Framework:** `discord.js` v14 (`@discordjs/builders`, `@discordjs/rest`)
* **Keep-Alive Server:** `express`

## 🚀 Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com
   cd discord-tournament-bot
   ```

2. **Install dependencies:**
   ```bash
   npm install discord.js @discordjs/builders @discordjs/rest discord-api-types express
   ```

3. **Configure Environment Variables:**
   Set up the following secrets in your hosting environment (or `.env` file):
   * `DISCORD_TOKEN`: Your Discord Bot Token
   * `CLIENT_ID`: Your Discord Application Client ID
   * `GUILD_ID`: Your target Discord Server ID

4. **Run the bot:**
   ```bash
   node index.js
   ```
> 💡 *Built to solve a real need for my gaming club—helping the club leader automate team registrations, run fair tournament brackets, and manage community announcements in Discord.*

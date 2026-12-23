# Private hosting with Claude as judge

One free Cloudflare Worker that does three jobs: checks the password on its server before it hands out the game's files,
serves the game, and passes typed answers to Claude Haiku. The keys are typed into Cloudflare only: never into this repo, the page or a chat.

1. **Claude key.** On platform.claude.com make a workspace called Kerfuffle, give it a monthly spend limit (5 dollars is plenty), and create an API key in that workspace. Copy it.
2. **Cloudflare.** Make a free account on dash.cloudflare.com. Workers & Pages, Create, Import a repository, connect GitHub, choose Buzz-Party-games. Under the build settings choose the branch the game is on. Leave the build command empty and the deploy command `npx wrangler deploy`. Save and deploy.
3. **Secrets.** In the new Worker: Settings, Variables and Secrets, Add, type Secret. Add `GAME_PASSWORD` (the password for the TV) and `ANTHROPIC_API_KEY` (the key from step 1).
4. Open the address Cloudflare shows (it ends in workers.dev) on the TV, type the password, play. Phones scan the code as before.
5. When that works: the GitHub repository can be made private and GitHub Pages switched off. The new address keeps working, and every new version still goes there by itself.

Menu names in both dashboards may differ a little.

**Cost** (Claude Haiku 5.5, 0.10 dollars per million tokens in and 0.50 out): one judging call is roughly 700 tokens in and 200 out, about 0.0002 dollars, so about 0.2 cents for a show with ten calls. Calls are limited to 40 a minute.

**What it protects.** Only phones' own files are open; the TV page, the questions and the judge need the password. Password tries are limited to 8 a minute per address. Changing `GAME_PASSWORD` signs every device out. If the judge is slow, off or out of credit, rounds use their built-in answer lists.

Test locally: `npx wrangler dev --var "GAME_PASSWORD:test"`.

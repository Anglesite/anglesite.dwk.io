# Anglesite

Anglesite is an AI webmaster. It helps a person build, publish and maintain a website that they own. It is a free, open-source plugin for Claude Code and Claude Cowork. Its skills are also published as [Open Agent Skills](https://agentskills.io) for other AI agents.

- Website: <https://anglesite.dwk.io/>
- Page index for agents: <https://anglesite.dwk.io/llms.txt>
- Plugin source: <https://github.com/Anglesite/anglesite-skills>
- Agent Skills source: <https://github.com/Anglesite/agent-skills>

## Installation

Full guide: <https://anglesite.dwk.io/getting-started/>

### Claude Desktop (Code or Cowork tab)

Both tabs need a [paid Claude plan](https://claude.com/pricing). Anglesite itself is free.

1. Click **+** in the prompt box, then **Plugins**, then **Manage plugins**.
2. Click **Add**, then **Add marketplace**.
3. Enter `Anglesite/anglesite-skills` and click **Sync**.
4. Click **Install** on the Anglesite plugin.

### Claude Code terminal

Claude Code needs a paid Claude plan or an Anthropic Console account.

```sh
claude plugin marketplace add Anglesite/anglesite-skills
claude plugin install anglesite
```

### Other agents (Codex, Cursor and more)

This step needs [Node.js](https://nodejs.org).

```sh
npx skills add Anglesite/agent-skills
```

To install one skill only:

```sh
npx skills add Anglesite/agent-skills --skill start
```

To update the skills later, run `npx skills update`.

## Configuration

- Each site keeps its settings in a `.site-config` file at the project root. The `start` skill writes this file. Later skills read it. It holds site choices, not secrets.
- `AGENTIC_CRAWLERS=allow|block` in `.site-config` controls `llms.txt` and the AI-crawler rules in `robots.txt`.
- Secrets (API tokens) go in environment variables, not in project files.
- Sites use Astro, the Keystatic CMS and Cloudflare Workers. See <https://anglesite.dwk.io/astro/> and <https://anglesite.dwk.io/hosting/>.

## Usage

1. Open an empty directory in your agent.
2. Run `/anglesite:start` (Claude), or ask your agent to use the `start` skill.
3. For other tasks, use a command below, or ask in plain English ("add a page", "change the colors").

In other agents, the skill names are the same as the commands, without the `/anglesite:` prefix.

| Command | What it does |
|---|---|
| `/anglesite:start` | Creates a new website |
| `/anglesite:deploy` | Publishes the site, after a security scan |
| `/anglesite:check` | Audits the site and fixes problems |
| `/anglesite:update` | Updates the template and dependencies |
| `/anglesite:domain` | Manages DNS records |
| `/anglesite:import` | Imports content from WordPress, Squarespace, Wix and others |
| `/anglesite:convert` | Converts a Hugo, Jekyll, Eleventy or other SSG project |
| `/anglesite:contact` | Adds a contact form |
| `/anglesite:backup` | Saves the site to GitHub |
| `/anglesite:stats` | Shows site analytics |

Full command reference: <https://anglesite.dwk.io/documentation/>

## Support

File bugs, feature requests and questions at <https://github.com/Anglesite/anglesite-skills/issues>.

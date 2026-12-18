// Writes contributions.json: the last year of GitHub contributions for one
// account, as GitHub's own calendar counts them. Only dates and counts leave
// this script; the token stays in the environment.
//
//   GH_TOKEN=... GH_LOGIN=kwzrl node .github/scripts/contributions.mjs
import { writeFile } from "node:fs/promises";

const token = process.env.GH_TOKEN;
const login = process.env.GH_LOGIN || "kwzrl";
if (!token) throw new Error("GH_TOKEN is not set");

const query = `query ($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

const response = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "contributions-snapshot" },
  body: JSON.stringify({ query, variables: { login } }),
});
if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
const body = await response.json();
if (body.errors) throw new Error(JSON.stringify(body.errors));

const calendar = body.data.user.contributionsCollection.contributionCalendar;
const all = calendar.weeks
  .flatMap((week) => week.contributionDays)
  .map((day) => ({ date: day.date, count: day.contributionCount }))
  .sort((a, b) => a.date.localeCompare(b.date));

// GitHub's calendar starts on the Sunday before the window, so its first
// few days lie outside "the last year" and are always zero. Keep 365 days
// ending today, unless that would drop a counted day.
const sum = (list) => list.reduce((n, day) => n + day.count, 0);
const last = new Date(`${all.at(-1).date}T00:00:00Z`);
last.setUTCDate(last.getUTCDate() - 364);
const from = last.toISOString().slice(0, 10);
const trimmed = all.filter((day) => day.date >= from);
const days = sum(trimmed) === calendar.totalContributions ? trimmed : all;

if (sum(days) !== calendar.totalContributions) {
  throw new Error(`days sum to ${sum(days)}, GitHub says ${calendar.totalContributions}`);
}

await writeFile("contributions.json", JSON.stringify({ total: calendar.totalContributions, days }) + "\n");
console.log(`${days.length} days, ${calendar.totalContributions} contributions, ${days[0].date} to ${days.at(-1).date}`);

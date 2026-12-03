import { cacheLife } from "next/cache";

export const YEAR = 2026;

export type Day = { date: string; count: number; weekday: number };

export type WrappedData = {
  login: string;
  name: string | null;
  avatarUrl: string;
  year: number;
  total: number;
  commits: number;
  prs: number;
  issues: number;
  reviews: number;
  repoCount: number;
  newRepos: number;
  starsEarned: number;
  days: Day[];
  activeDays: number;
  longestStreak: { length: number; start: string | null; end: string | null };
  bestDay: { date: string | null; count: number };
  months: number[];
  weekdays: number[];
  weekendShare: number;
  topRepos: { name: string; commits: number; stars: number; language: string | null; color: string | null }[];
  languages: { name: string; color: string; share: number }[];
  archetype: { title: string; emoji: string; blurb: string };
};

export class WrappedError extends Error {
  constructor(
    message: string,
    public code: "not_found" | "rate_limited" | "no_token" | "upstream",
  ) {
    super(message);
  }
}

const QUERY = `
query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login
    name
    avatarUrl(size: 400)
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      totalPullRequestReviewContributions
      totalRepositoriesWithContributedCommits
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount weekday } }
      }
      commitContributionsByRepository(maxRepositories: 25) {
        repository {
          nameWithOwner
          stargazerCount
          primaryLanguage { name color }
        }
        contributions { totalCount }
      }
    }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: { field: CREATED_AT, direction: DESC }) {
      nodes { createdAt stargazerCount }
    }
  }
}`;

type Result = { ok: true; data: WrappedData } | { ok: false; code: WrappedError["code"]; message: string };

export async function getWrapped(rawLogin: string): Promise<WrappedData> {
  const login = rawLogin.trim().replace(/^@/, "").toLowerCase();
  if (!/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(login)) {
    throw new WrappedError("That doesn't look like a GitHub username.", "not_found");
  }
  const res = await fetchWrapped(login);
  if (!res.ok) throw new WrappedError(res.message, res.code);
  return res.data;
}

// Cached per login so a viral share doesn't burn through the GitHub API rate limit.
// Errors cross the cache boundary as plain values, since custom error classes don't survive it.
async function fetchWrapped(login: string): Promise<Result> {
  "use cache";
  try {
    const data = await queryGitHub(login);
    cacheLife("hours");
    return { ok: true, data };
  } catch (e) {
    const err = e instanceof WrappedError ? e : new WrappedError("Something went wrong talking to GitHub.", "upstream");
    if (err.code === "not_found") cacheLife("hours");
    else cacheLife("seconds"); // rate limits and outages should retry quickly
    return { ok: false, code: err.code, message: err.message };
  }
}

async function queryGitHub(login: string): Promise<WrappedData> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new WrappedError("Server is missing GITHUB_TOKEN.", "no_token");

  const from = new Date(Date.UTC(YEAR, 0, 1));
  const endOfYear = new Date(Date.UTC(YEAR, 11, 31, 23, 59, 59));
  const to = new Date(Math.min(Date.now(), endOfYear.getTime()));

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      query: QUERY,
      variables: { login, from: from.toISOString(), to: to.toISOString() },
    }),
  });

  if (res.status === 403 || res.status === 429) {
    throw new WrappedError("GitHub is rate limiting us. Try again in a minute.", "rate_limited");
  }
  if (!res.ok) throw new WrappedError(`GitHub returned ${res.status}.`, "upstream");

  const json = await res.json();
  const user = json.data?.user;
  if (!user) {
    if (json.errors?.some((e: { type?: string }) => e.type === "RATE_LIMITED")) {
      throw new WrappedError("GitHub is rate limiting us. Try again in a minute.", "rate_limited");
    }
    throw new WrappedError(`No GitHub user named "${login}".`, "not_found");
  }

  return compute(user);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function compute(user: any): WrappedData {
  const cc = user.contributionsCollection;
  const days: Day[] = cc.contributionCalendar.weeks
    .flatMap((w: { contributionDays: { date: string; contributionCount: number; weekday: number }[] }) =>
      w.contributionDays,
    )
    .filter((d: { date: string }) => d.date.startsWith(String(YEAR)))
    .map((d: { date: string; contributionCount: number; weekday: number }) => ({
      date: d.date,
      count: d.contributionCount,
      weekday: d.weekday,
    }));

  const months = Array(12).fill(0);
  const weekdays = Array(7).fill(0);
  let activeDays = 0;
  let bestDay = { date: null as string | null, count: 0 };
  let longest = { length: 0, start: null as string | null, end: null as string | null };
  let run = 0;
  let runStart: string | null = null;

  for (const d of days) {
    months[Number(d.date.slice(5, 7)) - 1] += d.count;
    weekdays[d.weekday] += d.count;
    if (d.count > bestDay.count) bestDay = { date: d.date, count: d.count };
    if (d.count > 0) {
      activeDays++;
      if (run === 0) runStart = d.date;
      run++;
      if (run > longest.length) longest = { length: run, start: runStart, end: d.date };
    } else {
      run = 0;
    }
  }

  const total = cc.contributionCalendar.totalContributions;
  const weekendShare = total ? (weekdays[0] + weekdays[6]) / total : 0;

  type RepoContrib = {
    repository: { nameWithOwner: string; stargazerCount: number; primaryLanguage: { name: string; color: string } | null };
    contributions: { totalCount: number };
  };
  const repoContribs: RepoContrib[] = cc.commitContributionsByRepository;

  const topRepos = repoContribs.slice(0, 5).map((r) => ({
    name: r.repository.nameWithOwner,
    commits: r.contributions.totalCount,
    stars: r.repository.stargazerCount,
    language: r.repository.primaryLanguage?.name ?? null,
    color: r.repository.primaryLanguage?.color ?? null,
  }));

  const langMap = new Map<string, { color: string; weight: number }>();
  for (const r of repoContribs) {
    const lang = r.repository.primaryLanguage;
    if (!lang) continue;
    const cur = langMap.get(lang.name) ?? { color: lang.color ?? "#8b949e", weight: 0 };
    cur.weight += r.contributions.totalCount;
    langMap.set(lang.name, cur);
  }
  const langTotal = [...langMap.values()].reduce((s, l) => s + l.weight, 0);
  const languages = [...langMap.entries()]
    .sort((a, b) => b[1].weight - a[1].weight)
    .slice(0, 5)
    .map(([name, l]) => ({ name, color: l.color, share: langTotal ? l.weight / langTotal : 0 }));

  const ownedRepos: { createdAt: string; stargazerCount: number }[] = user.repositories.nodes;
  const createdThisYear = ownedRepos.filter((r) => r.createdAt.startsWith(String(YEAR)));

  const data: Omit<WrappedData, "archetype"> = {
    login: user.login,
    name: user.name,
    avatarUrl: user.avatarUrl,
    year: YEAR,
    total,
    commits: cc.totalCommitContributions,
    prs: cc.totalPullRequestContributions,
    issues: cc.totalIssueContributions,
    reviews: cc.totalPullRequestReviewContributions,
    repoCount: cc.totalRepositoriesWithContributedCommits,
    newRepos: createdThisYear.length,
    starsEarned: createdThisYear.reduce((s, r) => s + r.stargazerCount, 0),
    days,
    activeDays,
    longestStreak: longest,
    bestDay,
    months,
    weekdays,
    weekendShare,
    topRepos,
    languages,
  };

  return { ...data, archetype: archetypeFor(data) };
}

function archetypeFor(d: Omit<WrappedData, "archetype">): WrappedData["archetype"] {
  if (d.total < 30)
    return { title: "The Mysterious Lurker", emoji: "🥷", blurb: "Few commits, infinite mystique. Your best work is clearly still loading." };
  if (d.activeDays >= 250)
    return { title: "The Machine", emoji: "🤖", blurb: `${d.activeDays} active days. At this point GitHub should be paying you rent.` };
  if (d.longestStreak.length >= 30)
    return { title: "The Unstoppable", emoji: "🔥", blurb: `A ${d.longestStreak.length}-day streak. Weekends, holidays, nothing could stop you.` };
  if (d.reviews > 20 && d.reviews >= d.prs * 1.5)
    return { title: "The Guardian", emoji: "🛡️", blurb: "You reviewed more code than you wrote. The codebase sleeps safely because of you." };
  if (d.weekendShare > 0.35)
    return { title: "The Weekend Warrior", emoji: "⚔️", blurb: "Saturdays are for shipping. Your side projects thank you." };
  if (d.prs > 0 && d.prs >= d.commits * 0.25)
    return { title: "The Collaborator", emoji: "🤝", blurb: "PRs, discussions, merges. You build things with people, not just for them." };
  if (d.languages.length >= 5)
    return { title: "The Polyglot", emoji: "🌍", blurb: "Five languages deep. You don't pick a stack, the stack picks you." };
  if (d.newRepos >= 10)
    return { title: "The Idea Machine", emoji: "💡", blurb: `${d.newRepos} new repos this year. Some of them will even get a README.` };
  return { title: "The Builder", emoji: "🛠️", blurb: "Steady, consistent, always shipping. The quiet backbone of open source." };
}

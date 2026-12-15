"""Public profile fetching, validation and atomic caching. No browser credentials."""
import datetime as dt
import json
import os
from pathlib import Path
import random
import time

import requests

ROOT = Path(__file__).resolve().parents[1]
GH_USER = "eswarb-dev"
LC_USER = "EswarBalu"
LC_QUERY = """query($username:String!) {
  matchedUser(username:$username) { username profile { ranking }
    submitStatsGlobal {
      acSubmissionNum { difficulty count submissions }
      totalSubmissionNum { difficulty count submissions }
    }
  }
}"""
GH_QUERY = """query($login:String!, $from:DateTime!, $to:DateTime!, $after:String) {
  user(login:$login) {
    contributionsCollection(from:$from, to:$to) {
      contributionCalendar { totalContributions }
      restrictedContributionsCount
      totalCommitContributions
      commitContributionsByRepository(maxRepositories:100) {
        repository { nameWithOwner isPrivate }
        contributions(first:100, after:$after) {
          nodes { commitCount }
          pageInfo { hasNextPage endCursor }
        }
      }
    }
  }
}"""


def count(value):
    if type(value) is not int or value < 0:
        raise ValueError("Expected a nonnegative integer")
    return value


def request_json(url, *, payload=None, token=None, params=None):
    headers = {"User-Agent": "eswarb-dev-profile/1.0", "Accept": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    for attempt in range(3):
        try:
            response = requests.request("POST" if payload else "GET", url,
                                        json=payload, params=params, headers=headers,
                                        timeout=(10, 30))
            limited = response.status_code == 429 or (
                response.status_code == 403 and (
                    response.headers.get("X-RateLimit-Remaining") == "0"
                    or "Retry-After" in response.headers))
            if limited or response.status_code >= 500:
                if attempt == 2:
                    response.raise_for_status()
                retry = response.headers.get("Retry-After", "0")
                delay = float(retry) if retry.isdigit() else 0
                reset = response.headers.get("X-RateLimit-Reset", "0")
                if limited and reset.isdigit():
                    delay = max(delay, int(reset) - time.time())
                if delay > 30:
                    raise ValueError("Rate limited; retaining cache until next run")
                time.sleep(max(delay, 2 ** attempt) + random.random())
                continue
            response.raise_for_status()
            result = response.json()
            if isinstance(result, dict) and result.get("errors"):
                raise ValueError("GraphQL returned errors")
            return result
        except (requests.Timeout, requests.ConnectionError):
            if attempt == 2:
                raise
            time.sleep(2 ** attempt + random.random())
    raise ValueError("Request failed")


def parse_leetcode(raw):
    user = raw["data"]["matchedUser"]
    if user["username"].casefold() != LC_USER.casefold():
        raise ValueError("Unexpected LeetCode username")
    stats = user["submitStatsGlobal"]
    accepted = {row["difficulty"]: row for row in stats["acSubmissionNum"]}
    solved = {key: count(accepted[key]["count"]) for key in ("All", "Easy", "Medium", "Hard")}
    if solved["All"] != sum(solved[key] for key in ("Easy", "Medium", "Hard")):
        raise ValueError("Inconsistent solved counts")
    result = {"username": LC_USER, "solved": solved}
    rank = (user.get("profile") or {}).get("ranking")
    if type(rank) is int and rank > 0:
        result["ranking"] = rank
    totals = {row["difficulty"]: row for row in stats.get("totalSubmissionNum", [])}
    ac = accepted["All"].get("submissions")
    total = totals.get("All", {}).get("submissions")
    if type(ac) is int and type(total) is int and total > 0 and solved["All"] <= ac <= total:
        result.update(accepted_submissions=ac, total_submissions=total,
                      acceptance=round(100 * ac / total, 2))
    return result


def fetch_leetcode():
    return parse_leetcode(request_json("https://leetcode.com/graphql", payload={
        "query": LC_QUERY, "variables": {"username": LC_USER}}))


def fetch_github():
    # Explicit public endpoint, without a token: private repositories cannot leak.
    repos = []
    for page in range(1, 1001):
        batch = request_json(f"https://api.github.com/users/{GH_USER}/repos", params={
            "type": "owner", "per_page": 100, "page": page, "sort": "updated"})
        if not isinstance(batch, list):
            raise ValueError("Invalid repository response")
        for repo in batch:
            if repo["private"] is not False or repo["owner"]["login"].casefold() != GH_USER.casefold():
                raise ValueError("Unexpected repository visibility or owner")
            count(repo["stargazers_count"])
            if type(repo["fork"]) is not bool or type(repo["archived"]) is not bool:
                raise ValueError("Invalid repository flags")
        repos.extend(batch)
        if len(batch) < 100:
            break
    else:
        raise ValueError("Repository pagination limit reached")
    owned = [r for r in repos if not r["fork"]]
    recent = [r for r in owned if not r["archived"] and r["name"] != GH_USER
              and r["size"] > 0 and r.get("pushed_at")]
    recent.sort(key=lambda r: r["pushed_at"], reverse=True)
    result = {"username": GH_USER, "public_repositories": len(repos),
              "stars": sum(r["stargazers_count"] for r in owned),
              "recent": [{"name": r["name"], "pushed_at": r["pushed_at"],
                          "url": f'https://github.com/{GH_USER}/{r["name"]}'} for r in recent[:3]]}
    # Use the previous 365 complete UTC dates, with stable boundaries all day.
    today = dt.datetime.now(dt.timezone.utc).date()
    start = today - dt.timedelta(days=365)
    end = today - dt.timedelta(days=1)
    result["range"] = {"start": start.isoformat(), "end": end.isoformat()}
    token = os.environ.get("GITHUB_TOKEN")
    if not token:
        raise ValueError("GITHUB_TOKEN required for contribution statistics")
    variables = {"login": GH_USER, "from": f"{start}T00:00:00Z", "to": f"{end}T23:59:59Z"}
    raw = request_json("https://api.github.com/graphql", token=token, payload={
        "query": GH_QUERY, "variables": variables})
    collection = raw["data"]["user"]["contributionsCollection"]
    result["contributions"] = count(collection["contributionCalendar"]["totalContributions"])
    # Calendar is GitHub's public aggregate; it may include anonymized private
    # counts. Never persist private names or per-repository activity.
    grouped = collection["commitContributionsByRepository"]
    if len(grouped) < 100:
        public_counts = {}
        for repo in grouped:
            if repo["repository"]["isPrivate"] is not False:
                continue
            name = repo["repository"]["nameWithOwner"]
            connection = repo["contributions"]
            total = 0
            for page in range(5):
                total += sum(count(node["commitCount"]) for node in connection["nodes"])
                if not connection["pageInfo"]["hasNextPage"]:
                    break
                cursor = connection["pageInfo"]["endCursor"]
                if not isinstance(cursor, str) or not cursor:
                    raise ValueError("Missing contributions cursor")
                more = request_json("https://api.github.com/graphql", token=token, payload={
                    "query": GH_QUERY, "variables": dict(variables, after=cursor)})
                entries = more["data"]["user"]["contributionsCollection"]["commitContributionsByRepository"]
                connection = next(r["contributions"] for r in entries if r["repository"]["nameWithOwner"] == name)
            else:
                raise ValueError("Contribution pagination limit reached")
            public_counts[name] = total
        result["commits"] = sum(value for name, value in public_counts.items()
                                if name != f"{GH_USER}/{GH_USER}")
        # Exclude all profile-repository commit contributions (including legacy
        # updater commits). This avoids guessing from commit messages.
        profile_commits = public_counts.get(f"{GH_USER}/{GH_USER}", 0)
        result["contributions"] -= profile_commits
        count(result["contributions"])
        result["profile_commits_excluded"] = True
    search = request_json("https://api.github.com/search/issues", params={
        "q": f"is:pr is:public author:{GH_USER} created:{start}..{end}", "per_page": 1})
    if search.get("incomplete_results") is False:
        result["pull_requests"] = count(search["total_count"])
    validate_cache("github", result)
    return result


def validate_cache(service, data):
    if data["username"] != (GH_USER if service == "github" else LC_USER):
        raise ValueError("Cache username mismatch")
    if service == "github":
        for key in ("public_repositories", "stars", "contributions"):
            count(data[key])
        for key in ("commits", "pull_requests"):
            if key in data:
                count(data[key])
        start = dt.date.fromisoformat(data["range"]["start"])
        end = dt.date.fromisoformat(data["range"]["end"])
        if (end - start).days != 364:
            raise ValueError("Invalid date range")
        for repo in data["recent"]:
            if not isinstance(repo["name"], str) or not repo["name"]:
                raise ValueError("Invalid repository name")
            if repo["url"] != f'https://github.com/{GH_USER}/{repo["name"]}':
                raise ValueError("Invalid repository URL")
            dt.datetime.fromisoformat(repo["pushed_at"].replace("Z", "+00:00"))
    else:
        for key in ("All", "Easy", "Medium", "Hard"):
            count(data["solved"][key])
        if data["solved"]["All"] != sum(data["solved"][k] for k in ("Easy", "Medium", "Hard")):
            raise ValueError("Invalid cached solved totals")
        if "ranking" in data:
            count(data["ranking"])
        if "acceptance" in data:
            ac, total = count(data["accepted_submissions"]), count(data["total_submissions"])
            if not total or not data["solved"]["All"] <= ac <= total or data["acceptance"] != round(100 * ac / total, 2):
                raise ValueError("Invalid acceptance rate")
    if "updated_at" in data:
        dt.datetime.fromisoformat(data["updated_at"].replace("Z", "+00:00"))
    return data


def atomic_write(path, text):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists() and path.read_text(encoding="utf-8") == text:
        return
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_text(text, encoding="utf-8", newline="\n")
    os.replace(temporary, path)


def read_cache(service, root=ROOT):
    path = root / "data" / f"{service}-stats.json"
    try:
        return validate_cache(service, json.loads(path.read_text(encoding="utf-8")))
    except (OSError, ValueError, KeyError, TypeError):
        return None


def persist(service, fresh, root=ROOT):
    validate_cache(service, fresh)
    old = read_cache(service, root)
    # Record the last successful *changed snapshot*, never timestamp-only commits.
    if old and {k: v for k, v in old.items() if k != "updated_at"} == fresh:
        return old
    fresh = dict(fresh, updated_at=dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"))
    atomic_write(root / "data" / f"{service}-stats.json", json.dumps(fresh, indent=2) + "\n")
    return fresh

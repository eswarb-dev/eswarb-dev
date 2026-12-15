"""Small native terminal panels that wrap naturally as README images."""
from html import escape


def render(service, data):
    rows = []
    def row(label, value="", color="#c9d1d9"):
        rows.append((label, str(value), color))
    if service == "github":
        title = "GitHub activity"
        row("Username", "eswarb-dev")
        if data:
            row("Public repos", f'{data["public_repositories"]:,}')
            row("Stars", f'{data["stars"]:,}')
            row("Contributions", f'{data["contributions"]:,}')
            if "commits" in data:
                row("Public commits", f'{data["commits"]:,}')
            if "pull_requests" in data:
                row("Public PRs", f'{data["pull_requests"]:,}')
            row("", "")
            row("Recent pushes", "", "#58a6ff")
            for repo in data["recent"]:
                name = repo["name"]
                row(name if len(name) <= 28 else name[:27] + "…", repo["pushed_at"][:10])
        else:
            row("Status", "Data unavailable")
    else:
        title = "LeetCode"
        row("Username", "EswarBalu")
        if data:
            row("Solved", f'{data["solved"]["All"]:,}')
            for key, color in (("Easy", "#3fb950"), ("Medium", "#d29922"), ("Hard", "#f08080")):
                row(key, f'{data["solved"][key]:,}', color)
            if "ranking" in data:
                row("Ranking", f'{data["ranking"]:,}')
            if "acceptance" in data:
                row("Acceptance", f'{data["acceptance"]:.2f}%')
            row("", "")
            row("Distinct problems solved", "", "#7d8590")
            if "acceptance" in data:
                row("Acceptance uses submissions", "", "#7d8590")
        else:
            row("Status", "Data unavailable")
    w, h = 420, 420
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace">',
           f'<title>{title}</title>',
           '<rect width="420" height="420" rx="12" fill="#0d1117"/>',
           '<rect x=".5" y=".5" width="419" height="419" rx="12" fill="none" stroke="#30363d"/>',
           '<path d="M0 30H420" stroke="#30363d"/>']
    for i, color in enumerate(("#ff5f56", "#ffbd2e", "#27c93f")):
        out.append(f'<circle cx="{20+i*16}" cy="15" r="5" fill="{color}"/>')
    def text(x, y, value, color="#c9d1d9", size=13, anchor="start"):
        out.append(f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" text-anchor="{anchor}">{escape(str(value))}</text>')
    text(244, 19, f"~/ {title.lower()}", "#7d8590", 12, "middle")
    text(20, 58, "─ " + title, "#58a6ff", 14)
    for i, (label, value, color) in enumerate(rows):
        y = 86 + i * 24
        text(20, y, label, "#ffa657" if value else color)
        text(400, y, value, color, anchor="end")
    if data and service == "github":
        text(20, 370, f'{data["range"]["start"]} – {data["range"]["end"]} UTC', "#7d8590", 11)
        text(20, 386, "365 days · profile commits excluded" if data.get("profile_commits_excluded") else "365 days · GitHub calendar aggregate", "#7d8590", 11)
    if data:
        text(20, 406, "Snapshot " + data["updated_at"][:16].replace("T", " ") + " UTC", "#7d8590", 11)
    out.append("</svg>")
    return "\n".join(out) + "\n"

"""Refresh services independently; render the last valid snapshot on failure."""
import argparse
from profile_data import ROOT, fetch_github, fetch_leetcode, persist, read_cache, atomic_write
from render_profile_stats import render


def update(offline=False, root=ROOT, fetchers=None):
    fetchers = fetchers or {"github": fetch_github, "leetcode": fetch_leetcode}
    for service, fetch in fetchers.items():
        if not offline:
            try:
                persist(service, fetch(), root)
                print(f"{service}: fetched and validated")
            except Exception as exc:
                # Exception bodies may contain request headers; do not log them.
                print(f"::warning::{service}: {type(exc).__name__}; retaining last valid cache")
        data = read_cache(service, root)
        atomic_write(root / f"{service}-stats.svg", render(service, data))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--offline", action="store_true")
    update(parser.parse_args().offline)

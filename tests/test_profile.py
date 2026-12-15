import copy
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch, Mock
import xml.etree.ElementTree as ET

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import profile_data as data
from update_profile import update
from render_profile_stats import render


def lc_response():
    return {"data": {"matchedUser": {"username": "EswarBalu", "profile": {"ranking": 42},
        "submitStatsGlobal": {
            "acSubmissionNum": [{"difficulty": k, "count": c, "submissions": s}
                                for k, c, s in [("All", 6, 10), ("Easy", 3, 5), ("Medium", 2, 3), ("Hard", 1, 2)]],
            "totalSubmissionNum": [{"difficulty": "All", "count": 8, "submissions": 20}]}}}}


class ProfileTests(unittest.TestCase):
    def test_distinct_and_submission_acceptance(self):
        parsed = data.parse_leetcode(lc_response())
        self.assertEqual(parsed["solved"]["All"], 6)
        self.assertEqual(parsed["acceptance"], 50)

    def test_missing_optional_fields(self):
        raw = lc_response()
        raw["data"]["matchedUser"]["profile"] = None
        raw["data"]["matchedUser"]["submitStatsGlobal"]["totalSubmissionNum"] = []
        parsed = data.parse_leetcode(raw)
        self.assertNotIn("acceptance", parsed)
        self.assertNotIn("ranking", parsed)

    def test_bad_counts_rejected(self):
        for value in (-1, True, "6", None, 7):
            raw = lc_response()
            raw["data"]["matchedUser"]["submitStatsGlobal"]["acSubmissionNum"][0]["count"] = value
            with self.assertRaises(ValueError):
                data.parse_leetcode(raw)

    @patch("builtins.print")
    def test_failure_preserves_cache_and_other_service_runs(self, quiet):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            snapshot = data.parse_leetcode(lc_response())
            data.persist("leetcode", snapshot, root)
            path = root / "data/leetcode-stats.json"
            before = path.read_bytes()
            good = Mock(return_value=snapshot)
            update(root=root, fetchers={"github": Mock(side_effect=ValueError), "leetcode": good})
            good.assert_called_once()
            self.assertEqual(before, path.read_bytes())
            update(root=root, fetchers={"leetcode": Mock(side_effect=ValueError)})
            self.assertEqual(before, path.read_bytes())
            self.assertIn("Data unavailable", (root / "github-stats.svg").read_text())

    def test_unchanged_snapshot_no_writes(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            parsed = data.parse_leetcode(lc_response())
            first = data.persist("leetcode", parsed, root)
            path = root / "data/leetcode-stats.json"
            stamp = path.stat().st_mtime_ns
            self.assertEqual(first, data.persist("leetcode", parsed, root))
            self.assertEqual(stamp, path.stat().st_mtime_ns)

    def test_xml_escaping_and_unavailable(self):
        for service in ("github", "leetcode"):
            ET.fromstring(render(service, None))
        cached = data.read_cache("github")
        if cached:
            cached = copy.deepcopy(cached)
            cached["recent"][0]["name"] = '<script>&"'
            svg = render("github", cached)
            ET.fromstring(svg)
            self.assertIn("&lt;script&gt;", svg)
            self.assertNotIn("<script>", svg)

    @patch("profile_data.time.sleep")
    @patch("profile_data.requests.request")
    def test_bounded_retry(self, request, sleep):
        response = Mock(status_code=503, headers={})
        response.raise_for_status.side_effect = data.requests.HTTPError()
        request.return_value = response
        with self.assertRaises(data.requests.HTTPError):
            data.request_json("https://example.test")
        self.assertEqual(request.call_count, 3)
        self.assertEqual(sleep.call_count, 2)

    @patch.dict("os.environ", {"GITHUB_TOKEN": "test-only"})
    @patch("profile_data.request_json")
    def test_public_repo_pagination_and_commit_counts(self, request):
        def repo(i, **kw):
            return dict(name=f"project-{i}", private=False, owner={"login": "eswarb-dev"},
                        stargazers_count=1, fork=False, archived=False, size=1,
                        pushed_at="2026-01-01T00:00:00Z", **kw)
        first = [repo(i) for i in range(100)]
        first[0]["fork"] = True
        first[1]["name"] = "eswarb-dev"
        def connection(n, more=False):
            return {"nodes": [{"commitCount": n}], "pageInfo": {"hasNextPage": more, "endCursor": "cursor"}}
        def graphql(more=False):
            return {"data": {"user": {"contributionsCollection": {
                "contributionCalendar": {"totalContributions": 40},
                "commitContributionsByRepository": [
                    {"repository": {"nameWithOwner": "eswarb-dev/eswarb-dev", "isPrivate": False}, "contributions": connection(5)},
                    {"repository": {"nameWithOwner": "eswarb-dev/project", "isPrivate": False}, "contributions": connection(7 if more else 12, not more)},
                    {"repository": {"nameWithOwner": "secret/private", "isPrivate": True}, "contributions": connection(99)}]}}}}
        request.side_effect = [first, [repo(100)], graphql(), graphql(True), {"incomplete_results": False, "total_count": 4}]
        result = data.fetch_github()
        self.assertEqual(result["public_repositories"], 101)
        self.assertEqual(result["stars"], 100)
        self.assertEqual(result["commits"], 19)  # commitCount, not daily node count
        self.assertEqual(result["contributions"], 35)
        self.assertNotIn("secret", json.dumps(result))
        self.assertNotIn("eswarb-dev", [r["name"] for r in result["recent"]])
        self.assertEqual(request.call_args_list[1].kwargs["params"]["page"], 2)


if __name__ == "__main__":
    unittest.main()

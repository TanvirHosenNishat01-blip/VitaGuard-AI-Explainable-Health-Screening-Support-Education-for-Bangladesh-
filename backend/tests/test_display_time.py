import sys
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.services.display_time import format_bangladesh_time


class BangladeshDisplayTimeTests(unittest.TestCase):
    def test_naive_utc_rolls_into_next_year(self):
        self.assertEqual(
            format_bangladesh_time(datetime(2026, 12, 31, 20, 30)),
            "Jan 01, 2027, 02:30 AM BST",
        )

    def test_aware_values_represent_the_same_instant(self):
        expected = "Dec 15, 2026, 02:30 AM BST"
        self.assertEqual(format_bangladesh_time(datetime(2026, 12, 14, 20, 30, tzinfo=timezone.utc)), expected)
        self.assertEqual(format_bangladesh_time(datetime(2026, 12, 15, 2, 30, tzinfo=timezone(timedelta(hours=6)))), expected)

    def test_date_only_uses_bangladesh_calendar_date(self):
        self.assertEqual(format_bangladesh_time(datetime(2026, 12, 14, 20, 30), "%b %d, %Y"), "Dec 15, 2026")

    def test_missing_timestamp(self):
        self.assertEqual(format_bangladesh_time(None), "Recent")

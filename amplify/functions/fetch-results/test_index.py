import unittest
from datetime import datetime
from unittest.mock import Mock, patch

import index


class ParseResultPayloadTests(unittest.TestCase):
    def test_current_result_uses_draw_number_from_response(self):
        payload = {
            "result": {
                "drawNumber": 4983,
                "events": [
                    {
                        "eventNumber": 1,
                        "cancelled": False,
                        "outcomeScore": {"home": 3, "away": 3},
                    }
                ],
            }
        }

        draw_number, matches = index.parse_result_payload(payload)

        self.assertEqual(draw_number, 4983)
        self.assertEqual(
            matches,
            [
                {
                    "id": "4983_1",
                    "scoreHome": "3",
                    "scoreAway": "3",
                    "status": "Slut",
                    "cancelled": False,
                }
            ],
        )

    def test_specific_result_uses_requested_draw_number_and_handles_cancellation(self):
        payload = {
            "result": {
                "events": [
                    {
                        "eventNumber": 2,
                        "cancelled": True,
                    }
                ],
            }
        }

        draw_number, matches = index.parse_result_payload(payload, 4982)

        self.assertEqual(draw_number, 4982)
        self.assertEqual(matches[0]["id"], "4982_2")
        self.assertEqual(matches[0]["status"], "Inställd")
        self.assertIsNone(matches[0]["scoreHome"])
        self.assertIsNone(matches[0]["scoreAway"])


class AllGamesEndedTests(unittest.TestCase):
    def test_current_week_returns_true_when_every_match_has_ended(self):
        table = Mock()
        table.scan.return_value = {
            "Items": [
                {"id": "4982_1", "status": "Slut"},
                {"id": "4982_2", "status": "Inställd"},
            ]
        }

        result = index.all_games_ended(
            table,
            now=datetime(2026, 12, 13, 12, tzinfo=index.STOCKHOLM_TIMEZONE),
        )

        self.assertTrue(result)
        table.scan.assert_called_once_with(
            FilterExpression="season=:season AND #week=:week",
            ExpressionAttributeNames={"#status": "status", "#week": "week"},
            ExpressionAttributeValues={":season": "2026/27", ":week": 50},
            ProjectionExpression="id, #status",
        )

    def test_current_week_returns_false_when_a_match_is_not_ended(self):
        table = Mock()
        table.scan.return_value = {
            "Items": [
                {"id": "4982_1", "status": "Slut"},
                {"id": "4982_2", "status": "Andra halvlek"},
            ]
        }

        result = index.all_games_ended(
            table,
            now=datetime(2026, 12, 13, 12, tzinfo=index.STOCKHOLM_TIMEZONE),
        )

        self.assertFalse(result)

    def test_draw_number_returns_false_when_draw_has_no_matches(self):
        table = Mock()
        table.scan.return_value = {"Items": []}

        result = index.all_games_ended(table, draw_number=4982)

        self.assertFalse(result)
        table.scan.assert_called_once_with(
            FilterExpression="begins_with(id,:drawPrefix)",
            ExpressionAttributeNames={"#status": "status"},
            ExpressionAttributeValues={":drawPrefix": "4982_"},
            ProjectionExpression="id, #status",
        )


class HandlerTests(unittest.TestCase):
    @patch("index.get_current_draw_number", return_value=4984)
    @patch("index.get_result")
    @patch("index.all_games_ended", return_value=True)
    @patch("boto3.resource")
    def test_completed_week_skips_result_api(
        self,
        resource,
        all_games_ended,
        get_result,
        get_current_draw_number,
    ):
        table = resource.return_value.Table.return_value

        with patch.dict(index.os.environ, {"MATCH_TABLE_NAME": "Matches"}):
            response = index.handler({}, None)

        self.assertEqual(response["statusCode"], 200)
        get_current_draw_number.assert_called_once_with(table)
        all_games_ended.assert_called_once_with(table, 4984)
        get_result.assert_not_called()


if __name__ == "__main__":
    unittest.main()

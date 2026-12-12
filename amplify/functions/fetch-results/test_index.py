import unittest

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


if __name__ == "__main__":
    unittest.main()

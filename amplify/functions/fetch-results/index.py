import argparse
import json
import os
from datetime import datetime, timezone
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


API_URL = "https://api.spela.svenskaspel.se/draw/1/stryktipset/draws"
HEADERS = {
    "User-Agent": "Mozilla/5.0",
    "Accept": "application/json",
}


def parse_score(value):
    if isinstance(value, bool) or not isinstance(value, (int, str)):
        raise ValueError("Result response contained an invalid score.")

    try:
        score = int(value)
    except ValueError as error:
        raise ValueError("Result response contained an invalid score.") from error

    if score < 0:
        raise ValueError("Result response contained a negative score.")
    return str(score)


def parse_result_payload(payload, requested_draw_number=None):
    if not isinstance(payload, dict):
        raise ValueError("Svenska Spel result response was not a JSON object.")

    result = payload.get("result")
    if not isinstance(result, dict):
        raise ValueError("Svenska Spel result response did not contain a result.")

    result_draw_number = result.get("drawNumber")
    if requested_draw_number is None:
        if (
            isinstance(result_draw_number, bool)
            or not isinstance(result_draw_number, int)
            or result_draw_number <= 0
        ):
            raise ValueError(
                "Current result response did not contain a valid drawNumber."
            )
        draw_number = result_draw_number
    else:
        draw_number = requested_draw_number

    events = result.get("events")
    if not isinstance(events, list) or not events:
        raise ValueError("Svenska Spel result response did not contain any events.")

    matches = []
    for event in events:
        if not isinstance(event, dict):
            raise ValueError("Result response contained an invalid event.")

        event_number = event.get("eventNumber")
        if (
            isinstance(event_number, bool)
            or not isinstance(event_number, int)
            or event_number <= 0
        ):
            raise ValueError("Result response contained an invalid eventNumber.")

        cancelled = event.get("cancelled", False)
        if not isinstance(cancelled, bool):
            raise ValueError("Result response contained an invalid cancelled flag.")

        score_home = None
        score_away = None
        if not cancelled:
            outcome_score = event.get("outcomeScore")
            if not isinstance(outcome_score, dict):
                raise ValueError(
                    "Result response did not contain a valid outcomeScore."
                )
            score_home = parse_score(outcome_score.get("home"))
            score_away = parse_score(outcome_score.get("away"))

        matches.append(
            {
                "id": f"{draw_number}_{event_number}",
                "scoreHome": score_home,
                "scoreAway": score_away,
                "status": "Inställd" if cancelled else "Slut",
                "cancelled": cancelled,
            }
        )

    return draw_number, matches


def get_result(draw_number=None):
    url = (
        f"{API_URL}/{draw_number}/result"
        if draw_number is not None
        else f"{API_URL}/result"
    )
    request = Request(url, headers=HEADERS)

    with urlopen(request, timeout=20) as response:
        payload = json.loads(response.read().decode("utf-8"))

    return parse_result_payload(payload, draw_number)


def handler(event, context):
    raw_draw_number = event.get("drawNumber") if isinstance(event, dict) else None
    draw_number = None

    if raw_draw_number is not None:
        if isinstance(raw_draw_number, bool) or not isinstance(
            raw_draw_number, (int, str)
        ):
            return {
                "statusCode": 400,
                "body": json.dumps(
                    {"error": "Provide a positive drawNumber in the Lambda event."}
                ),
            }
        if isinstance(raw_draw_number, str) and not raw_draw_number.strip().isdigit():
            return {
                "statusCode": 400,
                "body": json.dumps(
                    {"error": "Provide a positive drawNumber in the Lambda event."}
                ),
            }

        draw_number = int(raw_draw_number)
        if draw_number <= 0:
            return {
                "statusCode": 400,
                "body": json.dumps(
                    {"error": "Provide a positive drawNumber in the Lambda event."}
                ),
            }

    table_name = os.environ.get("MATCH_TABLE_NAME")
    if not table_name:
        return {
            "statusCode": 500,
            "body": json.dumps({"error": "MATCH_TABLE_NAME is not configured."}),
        }

    try:
        resolved_draw_number, matches = get_result(draw_number)
    except (HTTPError, URLError, TimeoutError, ValueError) as error:
        print(f"Failed to fetch result: {error}")
        return {
            "statusCode": 502,
            "body": json.dumps({"error": f"Could not fetch result: {error}"}),
        }

    import boto3
    from botocore.exceptions import BotoCoreError, ClientError

    table = boto3.resource("dynamodb").Table(table_name)
    now = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    results = []

    for match in matches:
        try:
            if match["cancelled"]:
                table.update_item(
                    Key={"id": match["id"]},
                    UpdateExpression=(
                        "SET #status=:status, updatedAt=:updatedAt "
                        "REMOVE scoreHome, scoreAway"
                    ),
                    ExpressionAttributeNames={"#status": "status"},
                    ExpressionAttributeValues={
                        ":status": match["status"],
                        ":updatedAt": now,
                    },
                    ConditionExpression="attribute_exists(id)",
                )
            else:
                table.update_item(
                    Key={"id": match["id"]},
                    UpdateExpression=(
                        "SET scoreHome=:scoreHome, scoreAway=:scoreAway, "
                        "#status=:status, updatedAt=:updatedAt"
                    ),
                    ExpressionAttributeNames={"#status": "status"},
                    ExpressionAttributeValues={
                        ":scoreHome": match["scoreHome"],
                        ":scoreAway": match["scoreAway"],
                        ":status": match["status"],
                        ":updatedAt": now,
                    },
                    ConditionExpression="attribute_exists(id)",
                )
            results.append({"match": match["id"], "status": "success"})
        except (BotoCoreError, ClientError) as error:
            print(f"Failed to update {match['id']}: {error}")
            results.append(
                {
                    "match": match["id"],
                    "status": "error",
                    "error": str(error),
                }
            )

    status_code = 500 if any(item["status"] == "error" for item in results) else 200
    return {
        "statusCode": status_code,
        "body": json.dumps(
            {"drawNumber": resolved_draw_number, "matches": results}
        ),
    }


def main():
    parser = argparse.ArgumentParser(
        description="Fetch Stryktipset results and print them."
    )
    parser.add_argument(
        "draw_number",
        nargs="?",
        type=int,
        help="Optional Svenska Spel draw number",
    )
    args = parser.parse_args()
    if args.draw_number is not None and args.draw_number <= 0:
        parser.error("draw_number must be a positive integer")

    try:
        draw_number, matches = get_result(args.draw_number)
    except (HTTPError, URLError, TimeoutError, ValueError) as error:
        parser.exit(1, f"Could not fetch result: {error}\n")

    print(
        json.dumps(
            {"drawNumber": draw_number, "matches": matches},
            ensure_ascii=False,
            indent=2,
        )
    )


if __name__ == "__main__":
    main()

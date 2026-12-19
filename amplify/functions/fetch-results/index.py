import argparse
import json
import os
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


API_URL = "https://api.spela.svenskaspel.se/draw/1/stryktipset/draws"
HEADERS = {
    "User-Agent": "Mozilla/5.0",
    "Accept": "application/json",
}
ENDED_STATUSES = {"Slut", "Inställd"}
STOCKHOLM_TIMEZONE = ZoneInfo("Europe/Stockholm")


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


def get_live_matches(draw_number):
    request = Request(f"{API_URL}/{draw_number}", headers=HEADERS)

    with urlopen(request, timeout=20) as response:
        payload = json.loads(response.read().decode("utf-8"))

    if not isinstance(payload, dict):
        raise ValueError("Svenska Spel live response was not a JSON object.")

    draw = payload.get("draw")
    events = draw.get("drawEvents") if isinstance(draw, dict) else None
    if not isinstance(events, list) or not events:
        raise ValueError(
            "Svenska Spel live response did not contain any matches."
        )

    matches = []
    for event in events:
        if not isinstance(event, dict):
            raise ValueError("Live response contained an invalid event.")

        event_number = event.get("eventNumber")
        if (
            isinstance(event_number, bool)
            or not isinstance(event_number, int)
            or event_number <= 0
        ):
            raise ValueError("Live response contained an invalid eventNumber.")

        match = event.get("match")
        if not isinstance(match, dict):
            raise ValueError("Live response contained an invalid match.")

        status = match.get("status") or match.get("sportEventStatus")
        if not isinstance(status, str) or not status:
            raise ValueError("Live response contained an invalid match status.")

        cancelled = status == "Inställd"
        score_home = None
        score_away = None
        participants = match.get("participants")
        if isinstance(participants, list):
            teams = {
                participant.get("type"): participant
                for participant in participants
                if isinstance(participant, dict)
            }
            if not cancelled:
                home = teams.get("home")
                away = teams.get("away")
                if isinstance(home, dict):
                    score_home = parse_score(home["result"]) if "result" in home else None
                if isinstance(away, dict):
                    score_away = parse_score(away["result"]) if "result" in away else None

        matches.append(
            {
                "id": f"{draw_number}_{event_number}",
                "scoreHome": score_home,
                "scoreAway": score_away,
                "status": status,
                "cancelled": cancelled,
            }
        )

    return draw_number, matches


def get_current_draw_number(table):
    season, week = get_current_week()
    print(
        "Resolving current draw from DynamoDB:"
        f" season={season}, week={week}"
    )
    response = table.scan(
        FilterExpression="season=:season AND #week=:week",
        ProjectionExpression="id",
        ExpressionAttributeNames={"#week": "week"},
        ExpressionAttributeValues={
            ":season": season,
            ":week": week,
        },
    )

    draw_numbers = set()
    for item in response.get("Items", []):
        match_id = item.get("id")
        if isinstance(match_id, str) and "_" in match_id:
            prefix = match_id.split("_", 1)[0]
            if prefix.isdigit():
                draw_numbers.add(int(prefix))

    if len(draw_numbers) != 1:
        raise ValueError(
            "DynamoDB did not contain exactly one current draw number."
        )

    draw_number = draw_numbers.pop()
    print(f"Resolved current draw: draw_number={draw_number}")
    return draw_number


def get_current_week(now=None):
    current_time = now or datetime.now(STOCKHOLM_TIMEZONE)
    if current_time.tzinfo is None:
        current_time = current_time.replace(tzinfo=STOCKHOLM_TIMEZONE)
    else:
        current_time = current_time.astimezone(STOCKHOLM_TIMEZONE)

    week = current_time.isocalendar().week
    season_start = current_time.year if current_time.month >= 7 else current_time.year - 1
    season = f"{season_start}/{str(season_start + 1)[-2:]}"
    return season, week


def all_games_ended(table, draw_number=None, now=None):
    scan_kwargs = {
        "ProjectionExpression": "id, #status",
        "ExpressionAttributeNames": {"#status": "status"},
    }

    if draw_number is None:
        season, week = get_current_week(now)
        scan_kwargs.update(
            {
                "FilterExpression": "season=:season AND #week=:week",
                "ExpressionAttributeNames": {
                    "#status": "status",
                    "#week": "week",
                },
                "ExpressionAttributeValues": {
                    ":season": season,
                    ":week": week,
                },
            }
        )
    else:
        scan_kwargs.update(
            {
                "FilterExpression": "begins_with(id,:drawPrefix)",
                "ExpressionAttributeValues": {
                    ":drawPrefix": f"{draw_number}_",
                },
            }
        )

    print(
        "Scanning Match table:"
        f" filter_expression={scan_kwargs.get('FilterExpression')!r},"
        f" filter_values={scan_kwargs.get('ExpressionAttributeValues')!r}"
    )

    match_count = 0
    page_count = 0
    while True:
        response = table.scan(**scan_kwargs)
        items = response.get("Items", [])
        match_count += len(items)
        page_count += 1
        print(
            "Match statuses:"
            + " "
            + ", ".join(
                f"{item.get('id', 'unknown')}={item.get('status', 'unknown')}"
                for item in items
            )
        )
        print(
            "Scan page:"
            f" page={page_count}, item_count={len(items)},"
            f" cumulative_item_count={match_count},"
            f" has_more={('LastEvaluatedKey' in response)}"
        )
        if any(item.get("status") not in ENDED_STATUSES for item in items):
            return False
        if "LastEvaluatedKey" not in response:
            break
        scan_kwargs["ExclusiveStartKey"] = response["LastEvaluatedKey"]

    return match_count > 0


def handler(event, context):
    raw_draw_number = event.get("drawNumber") if isinstance(event, dict) else None
    draw_number = None
    print(
        "Fetch-results invocation:"
        f" raw_draw_number={raw_draw_number!r}"
    )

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

    import boto3
    from botocore.exceptions import BotoCoreError, ClientError

    table = boto3.resource("dynamodb").Table(table_name)

    if draw_number is None:
        try:
            draw_number = get_current_draw_number(table)
        except (BotoCoreError, ClientError, ValueError) as error:
            print(f"Failed to resolve current draw: {error}")
            return {
                "statusCode": 502,
                "body": json.dumps(
                    {"error": f"Could not resolve current draw: {error}"}
                ),
            }

    print(
        "Configured table:"
        f" name={table_name}, requested_draw_number={draw_number!r}"
    )

    try:
        matches_have_ended = all_games_ended(table, draw_number)
        print(
            "Completed-match check:"
            f" draw_number={draw_number!r}, matches_have_ended={matches_have_ended}"
        )
    except (BotoCoreError, ClientError) as error:
        print(f"Failed to check completed matches: {error}")
        return {
            "statusCode": 500,
            "body": json.dumps({"error": f"Could not check completed matches: {error}"}),
        }

    if matches_have_ended:
        print(
            "Skipping result fetch:"
            f" all matches for draw_number={draw_number!r} have ended"
        )
        return {
            "statusCode": 200,
            "body": json.dumps(
                {
                    "drawNumber": draw_number,
                    "matches": [],
                    "skipped": True,
                }
            ),
        }
    try:
        resolved_draw_number, matches = get_live_matches(draw_number)
        print(
            "Fetched results from Svenska Spel:"
            f" requested_draw_number={draw_number!r},"
            f" resolved_draw_number={resolved_draw_number},"
            f" match_count={len(matches)}"
        )
        print(
            "Fetched match statuses:"
            + " "
            + ", ".join(
                f"{match['id']}={match['status']}"
                f"(cancelled={match['cancelled']},"
                f"score={match['scoreHome']}-{match['scoreAway']})"
                for match in matches
            )
        )
    except (HTTPError, URLError, TimeoutError, ValueError) as error:
        print(f"Failed to fetch result: {error}")
        return {
            "statusCode": 502,
            "body": json.dumps({"error": f"Could not fetch result: {error}"}),
        }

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
            elif match["scoreHome"] is None or match["scoreAway"] is None:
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
            print(f"Updated match {match['id']}: status={match['status']}")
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
    success_count = sum(item["status"] == "success" for item in results)
    error_count = sum(item["status"] == "error" for item in results)
    print(
        "Fetch-results summary:"
        f" draw_number={resolved_draw_number},"
        f" success_count={success_count}, error_count={error_count},"
        f" status_code={status_code}"
    )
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

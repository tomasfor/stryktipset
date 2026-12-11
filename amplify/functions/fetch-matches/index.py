import argparse
import json
import os
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


API_URL = "https://api.spela.svenskaspel.se/draw/1/stryktipset/draws"
HEADERS = {
    "User-Agent": "Mozilla/5.0",
    "Accept": "application/json",
}


def get_local_output_path():
    try:
        return (
            Path(__file__).resolve().parents[3]
            / "data"
            / "stryktipset_matches.json"
        )
    except IndexError:
        return Path("/tmp") / "stryktipset_matches.json"


def get_matches(draw_number):
    request = Request(
        f"{API_URL}/{draw_number}",
        headers=HEADERS,
    )

    with urlopen(request, timeout=20) as response:
        payload = json.loads(response.read().decode("utf-8"))

    if not isinstance(payload, dict):
        raise ValueError("Svenska Spel API response was not a JSON object.")

    draw = payload.get("draw")
    if not isinstance(draw, dict):
        raise ValueError("Svenska Spel API response did not contain a draw.")

    draw_events = draw.get("drawEvents")
    if not isinstance(draw_events, list) or not draw_events:
        raise ValueError(f"Draw {draw_number} did not contain any matches.")

    registration_close = draw.get("regCloseTime")
    if not isinstance(registration_close, str):
        raise ValueError("Draw response did not contain regCloseTime.")

    close_time = datetime.fromisoformat(registration_close.replace("Z", "+00:00"))
    week = close_time.isocalendar()[1]
    season_start = close_time.year if close_time.month >= 7 else close_time.year - 1
    season = f"{season_start}/{str(season_start + 1)[-2:]}"

    matches = []
    for draw_event in draw_events:
        if not isinstance(draw_event, dict):
            raise ValueError("Draw response contained an invalid match.")

        match = draw_event.get("match")
        participants = match.get("participants") if isinstance(match, dict) else None
        if not isinstance(participants, list):
            raise ValueError("Match response did not contain participants.")

        teams = {
            participant.get("type"): participant
            for participant in participants
            if isinstance(participant, dict)
        }
        home_team = teams.get("home")
        away_team = teams.get("away")
        home = home_team.get("name") if home_team else None
        away = away_team.get("name") if away_team else None
        match_start = match.get("matchStart")
        event_number = draw_event.get("eventNumber")

        if not home or not away or not isinstance(match_start, str):
            raise ValueError("Match response was missing a team name or start time.")
        if isinstance(event_number, bool) or not isinstance(event_number, int):
            raise ValueError("Match response was missing a valid eventNumber.")

        datetime.fromisoformat(match_start.replace("Z", "+00:00"))
        matches.append(
            {
                "id": f"{draw_number}_{event_number}",
                "roundId": event_number - 1,
                "home": home,
                "away": away,
                "score": {
                    "home": home_team.get("result"),
                    "away": away_team.get("result"),
                },
                "status": match.get("status") or match.get("sportEventStatus"),
                "datetime": match_start,
                "week": week,
                "season": season,
            }
        )

    return matches


def get_current_draw_number():
    request = Request(API_URL, headers=HEADERS)

    with urlopen(request, timeout=20) as response:
        payload = json.loads(response.read().decode("utf-8"))

    if not isinstance(payload, dict):
        raise ValueError("Svenska Spel API response was not a JSON object.")

    draws = payload.get("draws")
    if not isinstance(draws, list) or not draws:
        raise ValueError("Svenska Spel API response did not contain a current draw.")

    draw_number = draws[0].get("drawNumber") if isinstance(draws[0], dict) else None
    if isinstance(draw_number, bool) or not isinstance(draw_number, int):
        raise ValueError("Current draw response did not contain a valid drawNumber.")
    if draw_number <= 0:
        raise ValueError("Current draw response contained a non-positive drawNumber.")

    return draw_number


def save_matches_locally(draw_number, matches):
    output_path = get_local_output_path()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(
            {"drawNumber": draw_number, "matches": matches},
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    return output_path


def main():
    parser = argparse.ArgumentParser(
        description="Fetch a Stryktipset draw and save its matches locally."
    )
    parser.add_argument("draw_number", type=int, help="Svenska Spel draw number")
    args = parser.parse_args()
    if args.draw_number <= 0:
        parser.error("draw_number must be a positive integer")

    try:
        matches = get_matches(args.draw_number)
    except (HTTPError, URLError, TimeoutError, ValueError) as error:
        parser.exit(1, f"Could not fetch draw {args.draw_number}: {error}\n")

    output_path = save_matches_locally(args.draw_number, matches)
    print(f"Saved {len(matches)} matches to {output_path}")


def handler(event, context):
    raw_draw_number = event.get("drawNumber") if isinstance(event, dict) else None
    if raw_draw_number is None:
        try:
            raw_draw_number = get_current_draw_number()
        except (HTTPError, URLError, TimeoutError, ValueError) as error:
            print(f"Failed to resolve current draw: {error}")
            return {
                "statusCode": 502,
                "body": json.dumps({"error": f"Could not resolve current draw: {error}"}),
            }

    if isinstance(raw_draw_number, bool) or not isinstance(raw_draw_number, (int, str)):
        return {
            "statusCode": 400,
            "body": json.dumps({"error": "Provide a positive drawNumber in the Lambda event."}),
        }
    if isinstance(raw_draw_number, str) and not raw_draw_number.strip().isdigit():
        return {
            "statusCode": 400,
            "body": json.dumps({"error": "Provide a positive drawNumber in the Lambda event."}),
        }

    try:
        draw_number = int(raw_draw_number)
        if draw_number <= 0:
            raise ValueError
    except (TypeError, ValueError):
        return {
            "statusCode": 400,
            "body": json.dumps({"error": "Provide a positive drawNumber in the Lambda event."}),
        }

    table_name = os.environ.get("MATCH_TABLE_NAME")
    if not table_name:
        return {
            "statusCode": 500,
            "body": json.dumps({"error": "MATCH_TABLE_NAME is not configured."}),
        }

    try:
        matches = get_matches(draw_number)
    except (HTTPError, URLError, TimeoutError, ValueError) as error:
        print(f"Failed to fetch draw {draw_number}: {error}")
        return {
            "statusCode": 502,
            "body": json.dumps({"error": f"Could not fetch draw {draw_number}: {error}"}),
        }

    import boto3
    from botocore.exceptions import BotoCoreError, ClientError

    table = boto3.resource("dynamodb").Table(table_name)
    now = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    results = []
    for match in matches:
        try:
            table.put_item(
                Item={
                    **match,
                    "createdAt": now,
                    "updatedAt": now,
                }
            )
            results.append(
                {"match": f"{match['home']} vs {match['away']}", "status": "success"}
            )
        except (BotoCoreError, ClientError) as error:
            print(f"Failed to save {match['id']}: {error}")
            results.append(
                {
                    "match": f"{match['home']} vs {match['away']}",
                    "status": "error",
                    "error": str(error),
                }
            )

    status_code = 500 if any(item["status"] == "error" for item in results) else 200
    return {
        "statusCode": status_code,
        "body": json.dumps({"drawNumber": draw_number, "matches": results}),
    }


if __name__ == "__main__":
    main()

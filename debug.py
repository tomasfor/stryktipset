
import requests
import json

BASE_URL = (
    "https://api.spela.svenskaspel.se/"
    "draw/1/stryktipset"
)

HEADERS = {
    "User-Agent": "Mozilla/5.0",
    "Accept": "application/json"
}

ENDPOINTS = [
    "draws/4981",
    "draws/4981/result",
    "draws/result"
]

for endpoint in ENDPOINTS:

    print("\n" + "=" * 70)
    print("ENDPOINT:", endpoint)
    print("=" * 70)

    try:
        response = requests.get(
            f"{BASE_URL}/{endpoint}",
            headers=HEADERS,
            timeout=20
        )

        print("HTTP:", response.status_code)

        response.raise_for_status()

        data = response.json()

        filename = endpoint.replace("/", "_") + ".json"

        with open(
            filename,
            "w",
            encoding="utf-8"
        ) as file:
            json.dump(
                data,
                file,
                ensure_ascii=False,
                indent=4
            )

        print("TOP-LEVEL KEYS:")
        print(list(data.keys()) if isinstance(data, dict) else type(data))

        print("\nJSON-INNEHÅLL:")
        print(json.dumps(
            data,
            ensure_ascii=False,
            indent=2
        )[:12000])

    except Exception as error:
        print("FEL:", error)

"""Send a predicted label to the local Next.js dictionary. No AI or camera needed."""
import argparse
import json
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


def translate_label(label: str, port: int = 3000) -> dict:
    request = Request(
        f"http://127.0.0.1:{port}/api/translate",
        data=json.dumps({"label": label}).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    with urlopen(request, timeout=10) as response:
        return json.load(response)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("label", help="ASL label, e.g. hello or thankyou")
    parser.add_argument("--port", type=int, default=3000)
    args = parser.parse_args()
    try:
        result = translate_label(args.label, args.port)
        print(json.dumps(result, ensure_ascii=False))
    except HTTPError as exc:
        raise SystemExit(f"HTTP {exc.code}: {exc.read().decode('utf-8')}") from exc
    except URLError as exc:
        raise SystemExit("Start the Next.js app with npm run dev first.") from exc

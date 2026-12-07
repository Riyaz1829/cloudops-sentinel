
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

from database import get_settings


def check_application_health(endpoint: str):
    settings = get_settings()
    timeout = settings["request_timeout_seconds"]

    start_time = time.perf_counter()

    try:
        request = Request(
            endpoint,
            headers={"User-Agent": "CloudOps-Sentinel/1.0"},
            method="GET"
        )

        with urlopen(request, timeout=timeout) as response:
            status_code = response.status

        status = "healthy" if 200 <= status_code < 400 else "down"

    except HTTPError as error:
        status_code = error.code
        status = "down"

    except (URLError, TimeoutError, OSError):
        status_code = None
        status = "down"

    response_time = (time.perf_counter() - start_time) * 1000

    return {
        "status": status,
        "status_code": status_code,
        "response_time_ms": round(response_time, 2)
    }

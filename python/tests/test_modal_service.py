import asyncio
from urllib.parse import urlparse

import modal
from test_time_to_first_frame import receive_first_frame


def backend_url() -> str:
    url = modal.Server.from_name("kine", "Backend").get_url()
    if url is None:
        raise AssertionError("deployed kine Backend has no URL")
    return url


def backend_ws_url() -> str:
    parsed = urlparse(backend_url())
    scheme = "wss" if parsed.scheme == "https" else "ws"
    return parsed._replace(scheme=scheme, path="/ws/signaling", query="", fragment="").geturl()


def test_modal_backend_receives_first_frame() -> None:
    frame = asyncio.run(receive_first_frame(backend_ws_url()))
    assert frame.width == 640
    assert frame.height == 480

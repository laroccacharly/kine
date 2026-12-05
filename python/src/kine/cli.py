import subprocess
import sys

import modal
import typer
import uvicorn

from kine.server import create_app

app = typer.Typer(add_completion=False)


@app.command()
def serve(host: str = "127.0.0.1", port: int = 8000) -> None:
    uvicorn.run(create_app(), host=host, port=port)


def backend_url() -> str:
    url = modal.Server.from_name("kine", "Backend").get_url()
    if url is None:
        raise SystemExit("deployed kine Backend has no URL")
    return url


def deploy() -> None:
    result = subprocess.run(("modal", "deploy", "app.py", *sys.argv[1:]), check=False)
    if result.returncode:
        raise SystemExit(result.returncode)
    print(backend_url())

import subprocess

import modal

image = modal.Image.debian_slim(python_version="3.12").uv_sync().add_local_python_source("kine")

app = modal.App("kine", image=image)


def serve_command(*, host: str = "0.0.0.0", port: int = 8000) -> list[str]:
    return [
        "uvicorn",
        "kine.server:create_app",
        "--factory",
        "--host",
        host,
        "--port",
        str(port),
    ]


@app.server(unauthenticated=True)
class Backend:
    @modal.enter()
    def start(self) -> None:
        subprocess.Popen(serve_command())

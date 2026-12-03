"""
CLI smoke test for selectable LLM models against the live research pipeline.

Usage (from backend/):
    uv run python smoke_models.py google:gemini-3.5-flash-lite
"""

import sys
import time

from dotenv import load_dotenv

load_dotenv(".env")

from app.services.llm_selection import use_model  # noqa: E402
from app.services.pipeline import run_pipeline  # noqa: E402

QUESTION = "Fourth amendment unreasonable search and seizure of vehicle without warrant"


def main() -> int:
    model_ids = sys.argv[1:]
    if not model_ids:
        print("Usage: uv run python smoke_models.py <model_id> [<model_id> ...]")
        return 1

    exit_code = 0
    for model_id in model_ids:
        start = time.perf_counter()
        try:
            with use_model(model_id):
                result = run_pipeline(QUESTION)
            elapsed = time.perf_counter() - start
            print(
                f"[{model_id}] outcome={result.outcome.value} "
                f"citations={len(result.citations)} "
                f"verified={result.citations_verified} "
                f"time={elapsed:.2f}s"
            )
            if result.abstain_reason:
                print(f"  abstain_reason: {result.abstain_reason}")
            if result.rejection_reason:
                print(f"  rejection_reason: {result.rejection_reason}")
        except Exception as exc:
            elapsed = time.perf_counter() - start
            print(f"[{model_id}] ERROR after {elapsed:.2f}s: {exc}")
            exit_code = 1

    return exit_code


if __name__ == "__main__":
    raise SystemExit(main())

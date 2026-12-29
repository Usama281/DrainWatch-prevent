"""Analyze an authorized DrainWatch CSV export without re-publishing contact data.

Example:
  python analysis/analyze_inquiries.py path/to/drainwatch-inquiries.csv
"""
from __future__ import annotations

import argparse
from pathlib import Path

import pandas as pd

REQUIRED_COLUMNS = {"inquiry_number", "service_type", "status", "created_at"}
CONVERTED_STAGES = {"approved", "converted"}


def analyze(source: Path, output_dir: Path) -> dict[str, object]:
    frame = pd.read_csv(source, encoding="utf-8-sig", dtype={"inquiry_number": "string"})
    missing = REQUIRED_COLUMNS - set(frame.columns)
    if missing:
        raise ValueError(f"CSV is missing required columns: {', '.join(sorted(missing))}")

    # Keep personally identifying columns in memory only; reports below are aggregated.
    dates = pd.to_datetime(frame["created_at"], errors="coerce", utc=True)
    frame = frame.assign(
        _created_at=dates,
        _month=dates.dt.tz_localize(None).dt.to_period("M").astype("string"),
        _service=frame["service_type"].fillna("Unspecified").astype("string").str.strip().replace("", "Unspecified"),
        _status=frame["status"].fillna("Unspecified").astype("string").str.strip().replace("", "Unspecified"),
    )

    output_dir.mkdir(parents=True, exist_ok=True)
    monthly = (frame.dropna(subset=["_created_at"]).groupby("_month", as_index=False)
               .size().rename(columns={"size": "inquiry_count", "_month": "month"}))
    by_service = (frame.groupby("_service", as_index=False).size()
                  .rename(columns={"_service": "service_type", "size": "inquiry_count"})
                  .sort_values("inquiry_count", ascending=False))
    by_status = (frame.groupby("_status", as_index=False).size()
                 .rename(columns={"_status": "current_status", "size": "inquiry_count"})
                 .sort_values("inquiry_count", ascending=False))

    monthly.to_csv(output_dir / "monthly_inquiries.csv", index=False)
    by_service.to_csv(output_dir / "service_demand.csv", index=False)
    by_status.to_csv(output_dir / "pipeline_status.csv", index=False)

    total = len(frame)
    converted = int(frame["_status"].isin(CONVERTED_STAGES).sum())
    conversion = (converted / total * 100) if total else 0.0
    valid_dates = frame["_created_at"].dropna()
    date_range = "No valid dates"
    if not valid_dates.empty:
        date_range = f"{valid_dates.min().date()} through {valid_dates.max().date()} (UTC)"
    duplicate_refs = int(frame["inquiry_number"].duplicated(keep=False).sum())
    invalid_dates = int(frame["_created_at"].isna().sum())
    summary = [
        "DrainWatch Prevent — inquiry data summary",
        "==========================================",
        f"Rows analyzed: {total}",
        f"Date coverage: {date_range}",
        f"Current status is approved/converted: {converted} ({conversion:.1f}%)",
        f"Rows with invalid/missing dates: {invalid_dates}",
        f"Rows with a duplicate inquiry reference: {duplicate_refs}",
        "",
        "Note: approved/converted is a current-stage snapshot, not a historical cohort conversion rate.",
        "This report contains aggregate counts only; it does not export contact names, email addresses, or phone numbers.",
    ]
    (output_dir / "analysis_summary.txt").write_text("\n".join(summary) + "\n", encoding="utf-8")
    return {"total": total, "monthly": monthly, "by_service": by_service, "by_status": by_status, "summary": summary}


def main() -> int:
    parser = argparse.ArgumentParser(description="Create aggregate summaries from a DrainWatch inquiry CSV export.")
    parser.add_argument("csv_file", type=Path, help="Authorized CSV downloaded from the admin inquiry export")
    parser.add_argument("--output", type=Path, default=Path("analysis-output"), help="Output directory (default: analysis-output)")
    args = parser.parse_args()
    if not args.csv_file.is_file():
        parser.error(f"CSV file does not exist: {args.csv_file}")
    try:
        result = analyze(args.csv_file, args.output)
    except (OSError, UnicodeError, ValueError, pd.errors.ParserError) as exc:
        parser.error(str(exc))
    print("\n".join(result["summary"]))
    print(f"\nAggregate CSV reports saved to: {args.output.resolve()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

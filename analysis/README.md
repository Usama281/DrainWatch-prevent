# Local inquiry analysis (Python)

The website dashboard provides database-driven inquiry and service-demand analytics. This optional local analysis script is a small Data Science exercise for exported inquiry data. It uses pandas and writes only aggregate outputs; names, emails, phone numbers and descriptions are not included in reports.

From the `drainwatch-prevent` folder, create a virtual environment and install the optional dependency:

```powershell
python -m venv .venv-analysis
.\.venv-analysis\Scripts\Activate.ps1
python -m pip install -r analysis\requirements.txt
python analysis\analyze_inquiries.py path\to\drainwatch-inquiries.csv
```

Output is written to `analysis-output/`: monthly inquiry counts, service demand counts, current pipeline-stage counts, and a text quality/coverage summary. This is descriptive analysis, not a forecast. The conversion percentage is the share currently marked approved/converted, not a historical cohort conversion rate.

Exports contain business contact information. Use only an authorized export, keep the raw CSV private, and delete it when no longer needed. The analysis outputs are aggregated and still should be handled according to the business's data-retention policy.

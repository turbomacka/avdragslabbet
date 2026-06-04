# Python reference implementation

The Python implementation cross-validates the TypeScript calculation engine with `decimal.Decimal`.

`npm run test:cross` sends 1,000 deterministic cases through the Python script and TypeScript implementation. The set includes individual modules and full household scenarios with tax pool, statutory reduction order, and usable/unused reduction totals.

Windows setup:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
```

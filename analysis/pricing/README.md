# Pricing analysis

This folder contains the pricing notebooks, their configuration, and the Python
pipeline modules. It is separate from the Next.js app's runtime data directory.

Run the notebooks from within the TigerLife repository. They discover the
repository root, import code from `analysis/pricing/src`, read input snapshots
from `src/data`, and write generated CSVs back to `src/data`.

The standalone `datagene` project remains in the workspace as the canonical
development and test project for the pipeline; this copy is retained for the
TigerLife analysis notebooks.

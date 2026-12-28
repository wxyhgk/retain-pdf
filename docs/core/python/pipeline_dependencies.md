# Python Pipeline Dependencies

This file is generated from static import scanning under `backend/pipeline`.
Regenerate with:
`python backend/pipeline/devtools/extract_pipeline_requirements.py --services-root backend --json-out docs/core/python/pipeline_dependencies.json --markdown-out docs/core/python/pipeline_dependencies.md --runtime-req-out docs/core/python/pipeline_runtime_requirements.in --test-req-out docs/core/python/pipeline_test_requirements.in`

## Runtime Python Packages

- `Pillow`
- `PyMuPDF`
- `rapidocr`
- `requests`
- `retainpdf_base`
- `retainpdf_table_agent`
- `retainpdf_table_agent_engine`
- `retainpdf_toc_agent_engine`
- `retainpdf_translation`
- `retainpdf_translation_classic`

## Test-only Python Packages

- `certifi`
- `pytest`
- `retainpdf_math`
- `retainpdf_toc_agent`
- `retainpdf_translation_agent`
- `retainpdf_translation_agent_engine`
- `urllib3`

## External Commands

- `typst`
  refs: `devtools/architecture_checks/translation_field_writers.py`, `devtools/architecture_checks/translation_source_readers.py`, `devtools/job_debug_runner.py`, `devtools/promptfoo/capture_case.py`, `devtools/promptfoo/replay.py`, `devtools/replay_translation_item.py`

## Package Map

| Import | Package | Runtime | Test | Example refs |
| --- | --- | --- | --- | --- |
| `PIL` | `Pillow` | yes | no | `retainpdf_pipeline/ocr/document_schema/formula_number_ocr.py`, `retainpdf_pipeline/ocr/document_schema/toc_scan_lines.py` |
| `certifi` | `certifi` | no | yes | `devtools/tests/translation/test_agent_flow.py` |
| `fitz` | `PyMuPDF` | yes | yes | `retainpdf_pipeline/ocr/document_schema/formula_number_ocr.py`, `retainpdf_pipeline/ocr/document_schema/pdf_geometry.py`, `retainpdf_pipeline/ocr/document_schema/pdf_text_recovery.py` |
| `pytest` | `pytest` | no | yes | `devtools/tests/agent_lab/test_agent_lab.py`, `devtools/tests/agent_lab/test_sample_complex.py`, `devtools/tests/agent_lab/test_sample_conference.py` |
| `rapidocr` | `rapidocr` | yes | no | `retainpdf_pipeline/ocr/document_schema/formula_number_ocr.py` |
| `requests` | `requests` | yes | yes | `devtools/tools/mineru_api_example.py` |
| `retainpdf_base` | `retainpdf_base` | yes | yes | `retainpdf_pipeline/foundation/shared/job_dirs.py`, `retainpdf_pipeline/foundation/shared/structured_errors.py`, `retainpdf_pipeline/ocr/document_schema/normalize_pipeline.py` |
| `retainpdf_math` | `retainpdf_math` | no | yes | `devtools/tests/test_latex_command_registry.py`, `devtools/tests/test_latex_source_repair.py`, `devtools/tests/translation/test_direct_typst_normalize.py` |
| `retainpdf_table_agent` | `retainpdf_table_agent` | yes | no | `retainpdf_pipeline/translate/tables_stage.py` |
| `retainpdf_table_agent_engine` | `retainpdf_table_agent_engine` | yes | no | `retainpdf_pipeline/translate/tables_stage.py` |
| `retainpdf_toc_agent` | `retainpdf_toc_agent` | no | yes | `devtools/tests/translation/test_toc_context_stage.py`, `devtools/tests/translation/test_translation_toc_entries.py` |
| `retainpdf_toc_agent_engine` | `retainpdf_toc_agent_engine` | yes | no | `retainpdf_pipeline/translate/toc_context_stage.py`, `retainpdf_pipeline/translate/toc_stage.py` |
| `retainpdf_translation` | `retainpdf_translation` | yes | yes | `retainpdf_pipeline/entrypoints/diagnose_failure_with_ai.py`, `retainpdf_pipeline/entrypoints/revise_translation_item.py`, `retainpdf_pipeline/translate/entrypoints/domain_prewarm.py` |
| `retainpdf_translation_agent` | `retainpdf_translation_agent` | no | yes | `devtools/tests/translation/test_agent_flow.py`, `devtools/tests/translation/test_agent_openai.py`, `devtools/tests/translation/test_dollar_balance.py` |
| `retainpdf_translation_agent_engine` | `retainpdf_translation_agent_engine` | no | yes | `devtools/tests/translation/test_agent_flow.py`, `devtools/tests/translation/test_agent_openai.py`, `devtools/tests/translation/test_fixed_translations.py` |
| `retainpdf_translation_classic` | `retainpdf_translation_classic` | yes | yes | `devtools/inspect_translation_repair_candidates.py`, `devtools/job_debug_runner.py`, `devtools/translation_repair_runner.py` |
| `urllib3` | `urllib3` | no | yes | `devtools/tests/translation/test_translation_shutdown_drain.py` |

## Dependency Sources

- `pyproject.toml`
- `uv.lock`
- `pipeline/pyproject.toml`
- `ai/pyproject.toml`

## Generated Outputs

- `docs/core/python/pipeline_dependencies.json`
- `docs/core/python/pipeline_dependencies.md`
- `docs/core/python/pipeline_runtime_requirements.in`
- `docs/core/python/pipeline_test_requirements.in`

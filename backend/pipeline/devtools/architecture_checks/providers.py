from __future__ import annotations

from devtools.architecture_checks.common import PACKAGE_ROOT
from devtools.architecture_checks.common import TRANSLATION_PACKAGE_ROOT
from devtools.architecture_checks.common import read_text
from devtools.architecture_checks.common import rel
from devtools.architecture_checks.common import scan_py_files


PIPELINE_ROOT = PACKAGE_ROOT / "runtime" / "pipeline"
TRANSLATION_ROOT = TRANSLATION_PACKAGE_ROOT
RENDERING_ROOT = PACKAGE_ROOT / "render"

PROVIDER_PRIVATE_IMPORT_PATTERNS = (
    "from retainpdf_pipeline.ocr.mineru_provider",
    "import retainpdf_pipeline.ocr.mineru_provider",
)
PROVIDER_RAW_TOKENS = (
    "layoutParsingResults",
    "prunedResult",
    "content_list",
)
PROVIDER_ADAPTER_IMPORT_PATTERNS = (
    "from retainpdf_pipeline.ocr.document_schema.provider_adapters",
    "import retainpdf_pipeline.ocr.document_schema.provider_adapters",
)
DOCUMENT_SCHEMA_ADAPTERS_ENTRY = PACKAGE_ROOT / "ocr" / "document_schema" / "adapters.py"


def check_pipeline_provider_leaks(errors: list[str]) -> None:
    for path in scan_py_files(PIPELINE_ROOT):
        text = read_text(path)
        rel_path = rel(path)
        for pattern in PROVIDER_PRIVATE_IMPORT_PATTERNS:
            if pattern in text:
                errors.append(
                    f"{rel_path}: runtime/pipeline must not import provider-specific services directly"
                )
                break
        for token in PROVIDER_RAW_TOKENS:
            if token in text:
                errors.append(
                    f"{rel_path}: runtime/pipeline must not understand provider raw token '{token}'"
                )
        for pattern in PROVIDER_ADAPTER_IMPORT_PATTERNS:
            if pattern in text:
                errors.append(
                    f"{rel_path}: runtime/pipeline must not depend on document_schema provider adapters directly"
                )
                break


def check_service_provider_raw_leaks(errors: list[str]) -> None:
    guarded_roots = (TRANSLATION_ROOT, RENDERING_ROOT)
    for root in guarded_roots:
        for path in scan_py_files(root):
            text = read_text(path)
            rel_path = rel(path)
            for pattern in PROVIDER_PRIVATE_IMPORT_PATTERNS + PROVIDER_ADAPTER_IMPORT_PATTERNS:
                if pattern in text:
                    errors.append(
                        f"{rel_path}: translation/rendering services must not depend on provider-specific raw adapters"
                    )
                    break
            for token in PROVIDER_RAW_TOKENS:
                if token in text:
                    errors.append(
                        f"{rel_path}: translation/rendering services must not consume provider raw token '{token}'"
                    )


def check_ocr_provider_boundaries(errors: list[str]) -> None:
    adapters_text = read_text(DOCUMENT_SCHEMA_ADAPTERS_ENTRY)
    if "from retainpdf_pipeline.ocr.mineru_provider" in adapters_text:
        errors.append(
            "services/document_schema/adapters.py: provider registry must route MinerU through document_schema/provider_adapters/mineru"
        )


__all__ = [
    "check_ocr_provider_boundaries",
    "check_pipeline_provider_leaks",
    "check_service_provider_raw_leaks",
]

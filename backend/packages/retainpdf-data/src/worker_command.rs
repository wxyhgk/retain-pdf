#[path = "worker_command/command_builder.rs"]
mod command_builder;
#[path = "worker_command/entrypoints.rs"]
mod entrypoints;
#[path = "worker_command/legacy_ocr.rs"]
mod legacy_ocr;
#[path = "worker_command/refine_override.rs"]
pub mod refine_override;
#[path = "worker_command/stage_commands.rs"]
mod stage_commands;
#[path = "worker_command/stage_specs.rs"]
pub(crate) mod stage_specs;

pub use self::legacy_ocr::{build_ocr_command, build_streaming_ocr_command};
pub use self::stage_commands::{build_worker_stage_command, RenderRefine, WorkerStageCommand};

#[cfg(test)]
mod tests;

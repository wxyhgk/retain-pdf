use retainpdf_files::DerivedArtifactDeps;

use crate::files::downloads::DownloadJobsDeps;

pub(super) fn derived_artifact_deps<'a>(deps: &'a DownloadJobsDeps<'a>) -> DerivedArtifactDeps<'a> {
    DerivedArtifactDeps::new(deps.worker_command)
}

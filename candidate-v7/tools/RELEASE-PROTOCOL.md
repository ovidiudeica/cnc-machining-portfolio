# Persistent publication protocol (candidate)
No real lesson is authorized by this document. Never commit private learning bundles or unreviewed personal content.
1. Export a public-only review bundle locally and manually inspect every field and reference before committing.
2. Use a dedicated publication branch and pull request. Record the exact bundle digest and reviewed source commit in review evidence. Any change invalidates the evidence.
3. Run the read-only rehearsal on the exact reviewed source. The review gate matches digest, commit and declared review flags; it does not authenticate reviewers.
4. Require independently verified GitHub review and required checks on the exact PR head before any production change. Branch protection and authorized reviewer configuration are not established by this candidate.
5. A future renderer must generate complete lesson content, stable anchors, search and graph from the approved revision in one Git commit. Do not publish until parity and privacy gates pass.
6. Preserve previous commits; revert a release commit through a reviewed PR if needed. Never erase history as a rollback mechanism.
Current implementation: read-only rehearsal and review evidence matching. Persistent production materialization, authenticated approval, deployment and rollback rehearsal remain blocked.

# Library release with staged inventory

Git refused to rebase with staged inventory changes. The lookup for rebase
with uncommitted changes cannot authorize moving another task's edits.
Compare the fetched tip with HEAD and publish from a clean temporary index.

The fetched main and HEAD matched at 94735dd. A temporary index isolates the release. The original index retains the staged inventory changes.

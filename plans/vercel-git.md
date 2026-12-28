# Brightwick Git deployments

Deploy main to the existing brightwick-hp project. Vercel lacks the Blood compiler.
Keep the local compiler path and publish only web/ after verifying the release
module against the existing source and binary fingerprints.

- [x] Reproduce the missing release path and reject stale source and binary files.
- [x] Verify a clean Git build, runtime checks and the production branch.
- [x] Compare the Git deployment with the production URLs.

Keep the previous READY build available for rollback. No gameplay changes.
The missing prepareVercel test failed before implementation. All six Node checks now pass. The rebuilt module matches the existing production bytes.
A clean staged export passed the Vercel install, probe and preview tests. Vercel reports blood-stack/brightwick on main.
Push ade8bff reached READY for the same SHA. Both brightwick-hp.vercel.app and bloodstack.dev/brightwick/ served the exact release HTML and Wasm.

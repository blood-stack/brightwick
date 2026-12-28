# Check the production target

The Vercel CLI added team scope to a provider namespace lookup. That route rejected the scope with HTTP 400 and supplied no JSON. Production traffic was unaffected. The lookup for “vercel api teamId git-namespaces search-repo” returned authentication and packaging guidance. Neither applied because project inspection and the signed-in deployment lookup worked.

The scoped repository search succeeded and returned no matching project source. The project record had no Git link. Its existing production deployment identified the CLI and the main commit. Use that supported publication path with the compiled web directory, then verify the production alias against the build. A successful push alone cannot establish a deployment.

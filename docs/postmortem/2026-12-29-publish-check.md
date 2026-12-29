# Production project inspection

The release preflight assumed the Vercel project response always included an env list. This interrupted inspection before any deployment. The lookup for “Vercel env optional key” returned unrelated service configuration guidance. Reading the optional list with a default confirmed the GitHub project and main branch. Inspect variables separately before configuring the relay.

The environment listing confirmed an empty production environment before the change and the sensitive VILLAGE_HOST setting afterward. The shared code stays on the game host.

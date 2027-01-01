# Captured tweets

Playable-notes from game-development threads that paint the Brightwick art and
systems direction. Each directory is one post: `01.jpg`, `02.jpg`, ... in tweet
order plus `post.txt` (source URL, author, post text, Discord message ids) and
`images.txt` (the source URL of every image).

Capture window: every Discord message in `#「🤣」twitter-b` newer than
`1588417379497418762`, four posts, 40 images.

| Directory | Post | Author | Images |
| --- | --- | --- | --- |
| `2138721824376512559-1DavidNorman/` | 19 single-page guides for mapping game systems, mechanics, progression and economy | [@1DavidNorman](https://x.com/1DavidNorman/status/2138721824376512559) | 19 |
| `2138581990542868943-Kong_Hank/` | Lighting and shader cheat sheets: why stylized scenes stop looking like plastic toys | [@Kong_Hank](https://x.com/Kong_Hank/status/2138581990542868943) | 10 |
| `2138970278717804911-Kong_Hank/` | Visual cheat sheets vol. 4: stylized foliage, grass and wind | [@Kong_Hank](https://x.com/Kong_Hank/status/2138970278717804911) | 10 |
| `2138519772702933248-CharmerChenmeng/` | OpenAssets: 2,736 CC0 asset packs, 190K+ files, free for commercial use | [@CharmerChenmeng](https://x.com/CharmerChenmeng/status/2138519772702933248) | 1 |

## Why these are here

- The design-document thread is a template for one-page system maps, the same
  shape Brightwick uses for its camping, fishing and village loops.
- The lighting and shader sets name the exact cues that keep stylized scenes
  readable, which is the look Brightwick targets.
- The foliage set covers normal transfer, terrain blending and world-space wind,
  the three techniques Brightwick's outdoor rooms need.
- The OpenAssets post is the asset-library entry point the repository rule
  already points at.

## Capturing more

```sh
scripts/capture-tweets.py --after <discord-message-id> --channel <channel-id> --out docs/tweets
scripts/capture-tweets.py --message <id> <id> --dry-run
```

The script reads Discord messages (bot token from `~/.config/jarvis/.env`),
takes the tweets each message unfurls and saves the original images. A tweet
with more images than one message shows arrives as several messages; they merge
by tweet id, oldest message first, so a 19-image post lands as `01.jpg` to
`19.jpg`. That route works when the post itself is deleted, protected or
NSFW-flagged: the public web APIs return no body for those, while Discord's
unfurl still holds the `pbs.twimg.com` image URLs.

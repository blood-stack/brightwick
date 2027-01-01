# Captured tweets

Playable-notes from game-development threads that paint the Brightwick art and
systems direction. Each directory is one post: `01.jpg`, `02.jpg`, ... in tweet
order plus a `post.txt` with the source URL, author and post text.

| Directory | Post | Author | Images |
| --- | --- | --- | --- |
| `2138721824376512559-1DavidNorman/` | 19 single-page guides for mapping game systems, mechanics, progression and economy | [@1DavidNorman](https://x.com/1DavidNorman/status/2138721824376512559) | 4 |
| `2138581990542868943-Kong_Hank/` | Lighting and shader cheat sheets: why stylized scenes stop looking like plastic toys | [@Kong_Hank](https://x.com/Kong_Hank/status/2138581990542868943) | 4 |
| `2138970278717804911-Kong_Hank/` | Visual cheat sheets vol. 4: stylized foliage, grass and wind | [@Kong_Hank](https://x.com/Kong_Hank/status/2138970278717804911) | 4 |

## Why these are here

- The design-document thread is a template for one-page system maps, the same
  shape Brightwick uses for its camping, fishing and village loops.
- The lighting and shader sets name the exact cues that keep stylized scenes
  readable, which is the look Brightwick targets.
- The foliage set covers normal transfer, terrain blending and world-space wind,
  the three techniques Brightwick's outdoor rooms need.

## Capturing more

```sh
scripts/capture-tweets.py --message <discord-message-id> --out docs/tweets
scripts/capture-tweets.py --message <id> <id> --dry-run
```

The script reads the Discord message (bot token from `~/.config/jarvis/.env`),
takes the tweet each message unfurls and saves the original images from the
unfurl. That route works when the post itself is deleted, protected or
NSFW-flagged: the public web APIs return no body for those, while Discord's
unfurl still holds the `pbs.twimg.com` image URLs.

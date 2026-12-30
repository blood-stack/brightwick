# Brightwick · Five solo playtests

Choose one adventure and try the action below. Each address keeps its own browser save. You can also [play all five together](https://bloodstack.dev/brightwick/) in the released game.

## Workflow Usage

Use the PC links on the computer running the previews. On a phone, choose the matching port from the playtest message. Use Wi-Fi on the same network or turn on Tailscale for mobile data.

Walk with the stick or **WASD**. Tap the action prompt or press **F**. Close an activity with **×** or **Esc**, then use the return prompt or **G** to go back one room. The **Menu → Camp** shortcut also takes you to the forest. Pack either meal.

### 🏊 Harry’s first swim

[PC](http://127.0.0.1:4411/) · Port 4411

In the middle cottage, walk to the glass slider and choose **Backyard**. At the pool, choose **Swim together**. Watch Filippe’s front crawl, then look for spray from Harry’s paws as he switches from doggy paddle to freestyle. Kevin and Helen cheer from the deck. After 15 seconds, try **Photo** or **Replay**.

### 🌲 Forest, Star Lake and Lantern Mine

[PC](http://127.0.0.1:4412/) · Port 4412

Follow gold arrows from the plaza to the right of the middle cottage. Choose **Forest** by the firs and pack. At camp, take the blue arrows on the right to **Star Lake** for fishing. Back at the fork, follow the gold arrows north to **Lantern Mine**. Choose **Mine ore**, then strike the same rock twice. The first hit reveals a vein. The second gives one copper and leaves an empty socket.

### 🏀 Daytime games

[PC](http://127.0.0.1:4413/) · Port 4413

Between 6 AM and 6 PM on the village clock, watch Harry and Filippe. When they play ball, move close and choose **Pass back**. The ball comes back to your walker. If they water flowers or dance first, wait for their next game.

### 🎣 Star Lake

[PC](http://127.0.0.1:4414/) · Port 4414

On this lake-only build, use **Menu → Camp** and go east to **Star Lake**. Try **Fish here** at each bank, then **Sit together** by the lights. Each bank has three kinds of fish. Try **Stand** and **Photo** and check that all four faces fit.

### 🌙 Family bedtime

[PC](http://127.0.0.1:4415/) · Port 4415

At the stairs in the middle cottage, choose **Upstairs**. Walk to the foot of the bed and choose **Tuck in**. Four faces stay above one quilt. Everyone wakes upstairs after ten seconds.

Which moment would you replay? If a face or button gets cut off, mention the adventure, device and screen orientation.

## Smoke Test

With the five previews running, check the links from the host computer.

```sh
curl -fsS -o /dev/null -w '%{url_effective} %{http_code}\n' 'http://127.0.0.1:[4411-4415]/'
```

## Expected Output

The command exits **0** and prints five lines.

```text
http://127.0.0.1:4411/ 200
http://127.0.0.1:4412/ 200
http://127.0.0.1:4413/ 200
http://127.0.0.1:4414/ 200
http://127.0.0.1:4415/ 200
```

## Open In Viewer

From the repo, run `nvim docs/user/family-adventures-testing.md`. Press **F8** to toggle the Chrome preview or **F9** to restart it.

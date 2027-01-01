# Browser port in use

Chrome owned the default CDP port. Blood Browser could not bind to 9222 and Chrome returned HTTP 404 for version discovery there. A shared tab also timed out during navigation. This delayed inspection without affecting the game.

Blood Browser started on port 19326 and loaded the game, but its dining room click timed out. The isolated Chrome click also timed out. Opening saved rooms directly in isolated Chrome produced dining room and landing frames with visible windows. A fixed delay can capture the loading screen. Wait for the game to finish loading before inspecting individual rooms.

The shared incident lookup reported unrelated backup and terminal validation errors. No permanent browser change was needed.

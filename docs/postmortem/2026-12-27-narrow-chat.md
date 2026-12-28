# Narrow chat obscures the speaker

In the phone screenshot the dialogue covers Harry. The portrait layout reserves 240 pixels below the bubble for controls even inside a short frame. The search for “brightwick narrow mobile dialogue touch controls” surfaced a PDF toolbar measurement case, unrelated to the game. Reproduce at 372 × 454 and test dismissal and control recovery.

The original check failed for vertical placement. The first CSS pass exposed Filippe, but Chrome waited 30 seconds for the stick after an outside tap. The active button transform changes the fixed hit area's containing block during a press. Check with that transform disabled.

With the active transform disabled and the greeting centered using margins, the same outside tap closed both greetings. Chrome showed both plushes from head to foot in the 372 × 454 Bloodstack frame. The full-frame hit area uses the existing greeting button, so closing still advances the nearby speaker. Recheck with the mobile Chrome script after changes to button transforms.

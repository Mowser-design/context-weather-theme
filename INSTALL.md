# Install the Context Weather theme

## What you need

- The Claude desktop app with the Code tab, on a recent version.
- Custom themes show in the desktop app. The terminal does not draw the sky.

## The easy way

1. Open the Claude desktop app and go to the Code tab.
2. Drop the zip file into the chat.
3. Type: "Install this mod. Follow INSTALL.md in the zip."

Claude then does the steps below for you.

## The steps by hand

1. Unzip the pack. Put the `context-weather-theme` folder in your Downloads folder.

2. Open Claude Code.

3. Add the pack. Type this:

   ```
   /plugin marketplace add ~/Downloads/context-weather-theme
   ```

4. Install the mod. Type this:

   ```
   /plugin install context-weather@context-weather-theme
   ```

5. Load it. Type:

   ```
   /reload-plugins
   ```

6. Try it. Type `/weather rainy`. The sky behind the chat changes. Type `/weather auto` to follow your context window again.

## Note for Claude, if you install this for someone

Unzip the pack to the Downloads folder. Then run these in the terminal, with the full path to the unzipped folder:

```
claude plugin marketplace add <full path to the context-weather-theme folder>
claude plugin install context-weather@context-weather-theme
```

Then tell the person to type `/reload-plugins`, or to restart Claude Code.

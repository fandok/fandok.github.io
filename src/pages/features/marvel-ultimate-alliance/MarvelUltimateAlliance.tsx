import { For } from 'solid-js'
import { Title } from '@solidjs/meta'
import styles from './MarvelUltimateAlliance.module.css'

// Suggested XInput Plus layout for the Rexus Asta GX150.
const XINPUT_PLUS_MAPPING = [
  ['Right stick X / Y', 'Z Axis / Z Rotation'],
  ['X, A, B, Y', 'Buttons 1, 2, 3, 4'],
  ['LB, RB', 'Buttons 5, 6'],
  ['LT, RT', 'Buttons 7, 8'],
  ['Back, Start', 'Buttons 9, 10'],
  ['Left / right stick click', 'Buttons 11, 12'],
]

function MarvelUltimateAlliance() {
  return (
    <main class={styles.page}>
      <Title>Marvel: Ultimate Alliance PC guide · fandok</Title>

      <header class={styles.header}>
        <h1 class={styles.title}>Marvel: Ultimate Alliance (2006) — PC Installation &amp; Gamepad Guide</h1>
        <p class={styles.lead}>
          A step-by-step guide for installing the 2006 Windows PC version of Marvel: Ultimate Alliance (sourced
          from MyAbandonware), applying modern Windows 10/11 compatibility fixes, adding the Official Characters
          Pack (OCP) 2.4 mod, and configuring a third-party PC gamepad.
        </p>
      </header>

      <p class={styles.note}>
        <strong>Important Note:</strong> Activision delisted Marvel: Ultimate Alliance (along with the 2016
        remaster and sequel) from digital stores in July 2018 due to licensing. The 2006 PC version is
        recommended over the 2016 Steam remaster if you want access to the Marvel Mods community (800+ mods and
        the 55-hero roster) and up to 4-player local co-op (or online via LAN tools / OpenSpy); the 2016
        remaster breaks most community mods and introduces bugs.
      </p>

      <section class={styles.section}>
        <h2>Section 1: Prerequisites &amp; What You Need</h2>
        <ul class={styles.list}>
          <li><strong>Operating System:</strong> Windows 10 or Windows 11 PC.</li>
          <li><strong>Game Files:</strong> The 2006 PC ISO and included NoDVD patch (listed on MyAbandonware).</li>
          <li>
            <strong>Install Location:</strong> A writable, non-system install folder such as{' '}
            <code>C:\Games\Marvel Ultimate Alliance</code> (avoid Program Files so patches, mods, and scripts do
            not hit admin permission issues).
          </li>
          <li>
            <strong>Community Mod (Optional):</strong> Official Characters Pack (OCP) 2.4 from{' '}
            <a href="https://marvelmods.com/forum/index.php/topic,11037.0.html" target="_blank" rel="noopener noreferrer">
              Official Characters Pack (OCP) 2.4 on Marvel Mods
            </a>.
          </li>
          <li>
            <strong>Input Tools (Optional):</strong> Third-party gamepad tools if needed (XInput Plus, Steam
            Input, and/or Ultimate Controller Support by Rampage).
          </li>
        </ul>
      </section>

      <section class={styles.section}>
        <h2>Section 2: Installing the 2006 PC Version</h2>
        <ol class={styles.list}>
          <li>
            <strong>Mount the ISO and install outside Program Files:</strong> Right-click the downloaded ISO and
            choose Mount (or use a tool such as WinCDEmu), then run <code>Setup.exe</code>. Set the installation
            directory to a non-system folder such as <code>C:\Games\Marvel Ultimate Alliance</code> instead of
            Program Files.
            <p class={styles.verification}>
              <em>Verification:</em> Installation finishes without errors and <code>Game.exe</code> exists
              inside <code>C:\Games\Marvel Ultimate Alliance</code>.
            </p>
          </li>
          <li>
            <strong>Apply the NoDVD executable:</strong> Copy the NoDVD <code>Game.exe</code> included with the
            archive and paste it into your game folder, replacing the original <code>Game.exe</code>.
            <p class={styles.verification}>
              <em>Verification:</em> Double-clicking <code>Game.exe</code> no longer prompts you to insert a
              DVD.
            </p>
          </li>
          <li>
            <strong>Enable Windows DirectPlay:</strong> Open the Start Menu, search for "Turn Windows features
            on or off", expand Legacy Components, check DirectPlay, click OK, and restart your PC.
            <p class={styles.verification}>
              <em>Verification:</em> After rebooting, the DirectPlay checkbox remains ticked in Windows
              Features.
            </p>
          </li>
          <li>
            <strong>Set resolution and test launch:</strong> Launch <code>Game.exe</code> once and use the arrow
            keys + Enter to go to Options -&gt; Video and raise the resolution from the default 800x600.
            <p class={styles.verification}>
              <em>Verification:</em> The main menu renders cleanly at your monitor resolution and creates or
              loads a save slot.
            </p>
          </li>
          <li>
            <strong>Install Official Characters Pack (OCP) 2.4 (Optional, Recommended):</strong> Download and
            install{' '}
            <a href="https://marvelmods.com/forum/index.php/topic,11037.0.html" target="_blank" rel="noopener noreferrer">
              Official Characters Pack (OCP) 2.4 from Marvel Mods
            </a>.
            This upgrades the base 23-character roster to 55 official characters (adding Colossus, Moon Knight,
            the 8 Xbox 360 DLC characters—Cyclops, Hawkeye, Hulk, Nightcrawler, Dr. Doom, Magneto, Sabretooth,
            and Venom—PSP exclusives Black Widow, Captain Marvel, and Ronin, and characters from X-Men Legends 1
            &amp; 2), along with exclusive comic missions and built-in controller fixes for Xbox One/Series
            (default), Xbox 360, and PS3/PS4 pads. Install OCP 2.4 before applying any third-party controller
            DLL wrapper like XInput Plus.
            <p class={styles.verification}>
              <em>Verification:</em> Launching the game shows the expanded 55-character roster at the
              S.H.I.E.L.D. access point / team selection screen.
            </p>
          </li>
        </ol>
      </section>

      <section class={styles.section}>
        <h2>Section 3: Setting Up a Third-Party PC Gamepad</h2>
        <p>
          The 2006 game predates modern XInput and uses the older DirectInput API. Most third-party PC gamepads
          (e.g., 8BitDo, GameSir, Fantech, Rexus, Logitech) default to XInput, which scrambles face buttons and
          merges or ignores the left and right triggers. Choose the first method below that fits your setup (do
          not stack multiple wrappers).
        </p>
        <h3>Subsection A: If You Installed OCP 2.4 (Test This First)</h3>
        <ul class={styles.list}>
          <li>
            Test OCP 2.4's built-in controller support before adding external tools, since two mods cannot share
            the same <code>dinput8.dll</code> file in the game's root folder.
          </li>
          <li>
            Connect your controller before launching <code>Game.exe</code>, open Options -&gt; Control Options,
            and verify your gamepad is selected as Player 1.
          </li>
        </ul>
        <h3>Subsection B: Option 1 — Switch Your Pad to DirectInput or PS4 Mode (No Extra Software)</h3>
        <ul class={styles.list}>
          <li>
            Check the back of your controller for a physical X / D switch, or use its button combo (commonly
            holding Home + A or Start + Select for a few seconds) to switch into DirectInput or PlayStation mode
            before launching <code>Game.exe</code>.
          </li>
          <li>
            Open Options -&gt; Control Options in-game, change Configuration from Automatic to Manual, and bind
            each button directly.
          </li>
          <li>
            <em>Verification:</em> Face buttons, analog sticks, and triggers perform the expected actions
            without overlap.
          </li>
        </ul>
        <h3>Subsection C: Option 2 — Use XInput Plus (Best for XInput-Only Gamepads)</h3>
        <ol class={styles.list}>
          <li>
            Extract XInput Plus to a folder, click Select next to Target Program, and choose your{' '}
            <code>Game.exe</code>.
          </li>
          <li>
            Go to Setting -&gt; DLL Files and make sure 32-bit is selected (the 2006 game is a 32-bit app;
            64-bit DLLs will not load).
          </li>
          <li>
            Open the DirectInput tab, check Enable DirectInput Output, click Advanced, and press Detect so it
            recognizes your gamepad.
          </li>
          <li>
            Map LT and RT to separate digital buttons (instead of a shared Z-axis) so both triggers work
            independently, and set the D-Pad to POV (or Buttons 13–16 if menus ignore your D-Pad).
          </li>
          <li>
            Click Apply to generate <code>dinput8.dll</code> and <code>XInputPlus.ini</code> inside your game
            folder.
          </li>
        </ol>
        <p>
          <em>Note:</em> Do not run XInput Plus alongside another mod that already places a{' '}
          <code>dinput8.dll</code> in the root folder.
        </p>
        <p>
          <em>Verification:</em> Launch <code>Game.exe</code> and confirm both triggers and D-Pad directions
          respond cleanly in Options -&gt; Control Options.
        </p>
        <h3>Subsection D: Option 3 — Route Through Steam Input (Backup Option)</h3>
        <ol class={styles.list}>
          <li>Open Steam, go to Games -&gt; Add a Non-Steam Game to My Library, and select <code>Game.exe</code>.</li>
          <li>Right-click the entry, open Properties -&gt; Controller, and enable Steam Input.</li>
          <li>
            Open the controller configurator and select a community Xbox layout for Marvel: Ultimate Alliance
            (or map triggers to keyboard keys if they still fail to register).
          </li>
        </ol>
        <p>
          <em>Verification:</em> Launching the game through Steam maps all buttons and triggers correctly
          in-game.
        </p>
        <h3>Subsection E: Optional Polish — Fix On-Screen Button Prompts</h3>
        <ul class={styles.list}>
          <li>Download Ultimate Controller Support (UCS) by Rampage (from Marvel Mods / GitHub).</li>
          <li>
            Once the game already recognizes your controller, run UCS's <code>Easy Install.bat</code> and pick
            your controller type (Xbox One/Series, PlayStation, etc.) to install matching HUD button icons.
            Requires installing the game outside Program Files.
          </li>
        </ul>
      </section>

      <section class={styles.section}>
        <h2>Section 4: My Setup — Rexus Asta GX150</h2>
        <p>
          This is the setup I have installed on my own PC, in{' '}
          <code>D:\Activision\Marvel - Ultimate Alliance</code>: the 2006 PC release with the Official Characters
          Pack 2 (OCP 2) mod and a Rexus Asta GX150 gamepad, which Windows detects as an Xbox 360 controller.
        </p>
        <h3>Why does the right analog stick show a "?" icon?</h3>
        <p>
          When you map the right stick in Options -&gt; Controls Options, the game shows a "?" instead of a button
          icon. The likely cause is that the game reads the pad through DirectInput instead of XInput and has no
          icon for the axes the right stick uses. The OCP 2 readme mentions the same "?" for Xbox One controllers.
        </p>
        <h3>Fix A: Ignore the "?" (Try This First)</h3>
        <ol class={styles.list}>
          <li>Open Options -&gt; Controls Options.</li>
          <li>Map the right stick to Camera, even though it shows "?".</li>
          <li>Load a level and check that the camera moves. If it does, nothing else is needed.</li>
        </ol>
        <h3>Fix B: Use XInput Plus 4.15</h3>
        <ol class={styles.list}>
          <li>
            Close the game and back up <code>xinput9_1_0.dll</code> from the game folder. Also read the{' '}
            <code>dinput8.dll</code> note in Section 3, Subsection C.
          </li>
          <li>Extract XInput Plus to its own folder and run it.</li>
          <li>
            Select <code>Game.exe</code> as the target program.
          </li>
          <li>In the DirectInput tab, tick Enable DirectInput Output, then open Customize.</li>
          <li>Set the mapping below and click Apply.</li>
          <li>In the game, reset or remap the controls.</li>
        </ol>
        <p>This mapping is a suggested starting point. If the camera axes are swapped, switch Z Axis and Z Rotation.</p>
        <table class={styles.table}>
          <thead>
            <tr>
              <th scope="col">Gamepad</th>
              <th scope="col">Set to</th>
            </tr>
          </thead>
          <tbody>
            <For each={XINPUT_PLUS_MAPPING}>
              {([input, output]) => (
                <tr>
                  <td>{input}</td>
                  <td>{output}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
        <h3>The button prompts don't match my gamepad</h3>
        <p>
          OCP 2 installs Xbox One icons by default. Other sets are in{' '}
          <code>1 - More controller support\texs</code>.
        </p>
        <ol class={styles.list}>
          <li>
            Back up <code>FontTexture0_beenox360_hd.png</code>, <code>Fullkeyset_eng.png</code> and{' '}
            <code>HudLogitech.png</code> from the game's <code>texs</code> folder.
          </li>
          <li>
            Copy the set you want into <code>texs</code>.
          </li>
          <li>
            Rename the copied files to the names above. For the Xbox 360 set, rename{' '}
            <code>Fullkeyset_360_eng.png</code> to <code>Fullkeyset_eng.png</code> and <code>Hud360+Xbox.png</code>{' '}
            to <code>HudLogitech.png</code>; <code>FontTexture0_beenox360_hd.png</code> keeps its name.
          </li>
        </ol>
        <p>
          The icon sets list buttons in different orders, so the right set depends on how the game reads your pad.
          Check the prompts in the game after swapping.
        </p>
      </section>

      <section class={styles.section}>
        <h2>Section 5: Quick Troubleshooting Table</h2>
        <table class={styles.table}>
          <thead>
            <tr>
              <th scope="col">Issue</th>
              <th scope="col">Fix</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Black screen or crash on launch</td>
              <td>
                Open <code>regedit</code>, go to{' '}
                <code>HKEY_CURRENT_USER\SOFTWARE\Activision\Marvel Ultimate Alliance\Settings\Display</code>{' '}
                (create any missing keys), add a String Value named <code>Resolution</code>, and set it to your
                resolution (e.g., <code>1920x1080</code>).
              </td>
            </tr>
            <tr>
              <td>Mouse cursor stuck in a corner</td>
              <td>Turn Vsync off inside Options -&gt; Video.</td>
            </tr>
            <tr>
              <td>Game fails to save progress</td>
              <td>
                Create an empty <code>Save</code> folder inside{' '}
                <code>Documents\Activision\Marvel Ultimate Alliance</code>.
              </td>
            </tr>
            <tr>
              <td>Pressing Start adds Player 2 instead of pausing</td>
              <td>
                The game is detecting both the raw gamepad and a virtual controller at once. Go to Options -&gt;
                Control Options and set Player 2's Device to Keyboard.
              </td>
            </tr>
            <tr>
              <td>Right stick shows a "?" icon</td>
              <td>Map it to Camera anyway and test it in a level. See Section 4 if the camera doesn't move.</td>
            </tr>
            <tr>
              <td>Controller is not detected</td>
              <td>
                The 2006 engine only scans for controllers at startup. Connect your gamepad (and switch to D/PS4
                mode if applicable) before launching <code>Game.exe</code>, and restart the game if the pad
                sleeps or disconnects.
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class={styles.section}>
        <h2>Section 6: Helpful Video Guides</h2>
        <ul class={styles.list}>
          <li>
            <a href="https://www.youtube.com/watch?v=g5wwzK-T5yo" target="_blank" rel="noopener noreferrer">
              Marvel Ultimate Alliance: Mod Installation Guide for PC (Marvel Mods)
            </a>{' '}
            — walkthrough for installing the 2006 PC version and mods in the right order.
          </li>
          <li>
            <a href="https://www.youtube.com/watch?v=kWc3-dBFbeY" target="_blank" rel="noopener noreferrer">
              The Best Way to Play Ultimate Alliance in 2025 (Sir Ninja Raiden)
            </a>{' '}
            — compares the 2006 PC, 2016 PC, and PSP versions side by side along with controller fixes.
          </li>
        </ul>
      </section>
    </main>
  )
}

export default MarvelUltimateAlliance

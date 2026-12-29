import { For, Show } from 'solid-js'
import { Title } from '@solidjs/meta'
import styles from './MarvelUltimateAlliance.module.css'

/** `ocp` members are missing from the original PC game and come with the Official Characters Pack. */
type Team = { name: string; base?: string; ocp?: string }

const SUPER_TEAMS: Team[] = [
  { name: 'Fantastic Four', base: 'Mr. Fantastic, Invisible Woman, Human Torch, Thing' },
  { name: 'New Fantastic Four', base: 'Spider-Man, Ghost Rider, Wolverine, Luke Cage', ocp: 'Hulk' },
  { name: 'Avengers', base: 'Captain America, Thor, Iron Man, Spider-Woman, Ms. Marvel', ocp: 'Hawkeye' },
  { name: 'Classic Avengers', base: 'Captain America, Thor, Iron Man, Black Panther', ocp: 'Hulk' },
  { name: 'New Avengers', base: 'Captain America, Luke Cage, Wolverine, Spider-Man, Spider-Woman' },
  { name: 'X-Men', base: 'Wolverine, Storm, Iceman', ocp: 'Colossus, Cyclops, Nightcrawler, Magneto, Sabretooth' },
  { name: 'Defenders', base: 'Dr. Strange, Silver Surfer, Iceman, Luke Cage', ocp: 'Hulk' },
  { name: 'Marvel Knights', base: 'Black Panther, Daredevil, Dr. Strange, Luke Cage, Spider-Man', ocp: 'Moon Knight' },
  { name: 'Agents of S.H.I.E.L.D.', base: 'Captain America, Nick Fury, Spider-Woman, Wolverine' },
  { name: 'Rogues Gallery', ocp: 'Venom, Dr. Doom, Magneto, Sabretooth' },
]

const THEMED_TEAMS: Team[] = [
  { name: 'Agile Warriors', base: 'Spider-Man, Spider-Woman, Elektra, Deadpool', ocp: 'Nightcrawler' },
  { name: 'Air Force', base: 'Human Torch, Ms. Marvel, Storm, Thor' },
  { name: 'Assassins', base: 'Blade, Deadpool, Elektra, Wolverine' },
  { name: 'Bad to the Bone', base: 'Blade, Ghost Rider, Luke Cage, Wolverine', ocp: 'Hulk, Sabretooth' },
  { name: 'Bruisers', base: 'Captain America, Thing, Luke Cage, Ms. Marvel', ocp: 'Colossus' },
  { name: 'Dark Past', base: 'Blade, Elektra, Ghost Rider, Spider-Woman' },
  { name: 'Double Date', base: 'Black Panther, Storm, Mr. Fantastic, Invisible Woman' },
  { name: 'Femme Fatale', base: 'Ms. Marvel, Storm, Invisible Woman, Elektra, Spider-Woman' },
  { name: 'Martial Artists', base: 'Black Panther, Captain America, Daredevil, Nick Fury', ocp: 'Moon Knight, Nightcrawler' },
  { name: 'Marvel Royalty', base: 'Black Panther, Dr. Strange, Storm, Thor', ocp: 'Dr. Doom' },
  { name: 'Natural Forces', base: 'Thor, Storm, Human Torch, Iceman' },
  { name: 'Natural Leaders', base: 'Captain America, Mr. Fantastic, Nick Fury, Storm, Dr. Strange', ocp: 'Cyclops, Magneto, Dr. Doom' },
  { name: 'Power Platoon', base: 'Silver Surfer, Iron Man, Ms. Marvel, Thor' },
  { name: 'Scorchers', base: 'Ghost Rider, Human Torch, Storm, Thor' },
  { name: 'Supernaturals', base: 'Blade, Dr. Strange, Ghost Rider, Thor' },
  { name: 'Weapons Specialists', base: 'Blade, Captain America, Deadpool, Elektra, Nick Fury', ocp: 'Hawkeye, Nightcrawler' },
]

function TeamTable(props: { teams: Team[] }) {
  return (
    <table class={styles.table}>
      <thead>
        <tr>
          <th scope="col">Team</th>
          <th scope="col">Pick any 4 from</th>
        </tr>
      </thead>
      <tbody>
        <For each={props.teams}>
          {(team) => (
            <tr>
              <td>{team.name}</td>
              <td>
                {team.base}
                <Show when={team.base && team.ocp}>, </Show>
                <Show when={team.ocp}>
                  <strong>{team.ocp}</strong>
                </Show>
              </td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  )
}

function MarvelUltimateAlliance() {
  return (
    <main class={styles.page}>
      <Title>Marvel: Ultimate Alliance PC guide · Edogawa</Title>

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
          This is the setup on my own PC: the 2006 PC release with the Official Characters Pack 2 (OCP 2) mod and a
          Rexus Asta GX150 gamepad, which Windows detects as an Xbox 360 controller. The game is installed in{' '}
          <code>D:\Activision\Marvel - Ultimate Alliance</code>.
        </p>
        <h3>Why does the right analog stick show a "?" icon?</h3>
        <p>
          When you map the right stick in Options -&gt; Control Options, the game shows a "?" instead of a button
          icon. The likely cause is that the game reads the pad through DirectInput instead of XInput and has no
          icon for the axes the right stick uses. The OCP 2 readme mentions the same "?" for Xbox One controllers.
        </p>
        <h3>The fix: ignore the "?"</h3>
        <ol class={styles.list}>
          <li>Open Options -&gt; Control Options.</li>
          <li>Map the right stick to Camera, even though it shows "?".</li>
          <li>Load a level and check that the camera moves.</li>
        </ol>
        <p>
          This is what works on my GX150: the camera moves normally and only the icon is wrong. If your camera
          doesn't move, try the other gamepad options in Section 3.
        </p>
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
            Copy the set you want to a temporary folder and rename the files there to the names above. For the Xbox
            360 set, rename{' '}
            <code>Fullkeyset_360_eng.png</code> to <code>Fullkeyset_eng.png</code> and <code>Hud360+Xbox.png</code>{' '}
            to <code>HudLogitech.png</code>; <code>FontTexture0_beenox360_hd.png</code> keeps its name.
          </li>
          <li>
            Copy the renamed files into the game's <code>texs</code> folder and replace the existing ones.
          </li>
        </ol>
        <p>
          The icon sets list buttons in different orders, so the right set depends on how the game reads your pad.
          Check the prompts in the game after swapping.
        </p>
      </section>

      <section class={styles.section}>
        <h2>Section 5: Team Bonuses</h2>
        <p>
          Put four matching characters together and the game names the team and gives it a bonus. For example, Mr.
          Fantastic, Invisible Woman, Human Torch and Thing become the Fantastic Four, with +20 health per KO.
        </p>
        <p>
          Characters in <strong>bold</strong> aren't in the original PC game and come with OCP 2.4. Its starting roster
          adds only Hulk, Hawkeye, Moon Knight and Captain Marvel; swap in the others with a tool such as
          OpenHeroSelect.
        </p>
        <p class={styles.note}>
          <strong>Not confirmed in OCP:</strong> the bold names come from a guide to the Xbox 360 character packs, not
          from OCP's own team file. If your game shows a different team name, trust the game.
        </p>
        <h3>Super Teams</h3>
        <TeamTable teams={SUPER_TEAMS} />
        <p>One guide says Hawkeye only counts as an Avenger with Captain America, Thor and Iron Man.</p>
        <h3>Themed Teams</h3>
        <TeamTable teams={THEMED_TEAMS} />
        <h3>Costume Teams</h3>
        <p>These need specific outfits.</p>
        <ul class={styles.list}>
          <li>
            Alternate Identities: Iron Man (War Machine), Ghost Rider (Western), Spider-Woman (Secret Wars), Ms. Marvel
            (Ventura), Thor (Beta Ray Bill).
          </li>
          <li>
            Flashback: the classic looks of Iceman, Captain America (WW2), Daredevil, Ghost Rider, Iron Man, Ms. Marvel
            and Wolverine.
          </li>
        </ul>
        <p>
          Sources: AbsolutCheats for{' '}
          <a href="https://www.absolutcheats.com/pc/marvel-ultimate-alliance-cheats" target="_blank" rel="noopener noreferrer">
            PC
          </a>{' '}
          and{' '}
          <a href="https://www.absolutcheats.com/xbox360/marvel-ultimate-alliance-cheats" target="_blank" rel="noopener noreferrer">
            Xbox 360
          </a>
          . For more teams, see the separate{' '}
          <a href="https://marvelmods.com/forum/index.php?topic=11156.0" target="_blank" rel="noopener noreferrer">
            Improved Teams mod
          </a>
          .
        </p>
      </section>

      <section class={styles.section}>
        <h2>Section 6: Quick Troubleshooting Table</h2>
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
              <td>Map it to Camera anyway and test it in a level. It's only a missing icon; see Section 4.</td>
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
        <h2>Section 7: Helpful Video Guides</h2>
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

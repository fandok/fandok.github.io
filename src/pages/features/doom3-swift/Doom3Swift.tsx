import { For } from 'solid-js'
import { Title } from '@solidjs/meta'
import styles from './Doom3Swift.module.css'

type Phase = {
  title: string
  goal: string
  tasks: string[]
  doneWhen: string
}

type Risk = {
  name: string
  detail: string
}

const SOURCE_REPO = 'https://github.com/id-Software/doom-3'
const REFERENCE_FORK = 'https://github.com/dhewm/dhewm3'

const phases: Phase[] = [
  {
    title: 'Reference build (C++)',
    goal: 'Run the original engine on the MacBook, so every Swift piece has something to be checked against.',
    tasks: [
      'Build dhewm3 (a maintained fork of this source) for arm64 with CMake and SDL2.',
      'Install the Steam copy of Doom 3 and point the engine at its base/ folder.',
      'Add debug commands that dump test data: the frame as PNG, and entity and physics state as JSON, for a fixed map, camera and input.',
      'Record a set of these "golden" files for a few maps and camera paths.',
    ],
    doneWhen: 'The game runs to the main menu and into a map, and golden files are on disk.',
  },
  {
    title: 'idlib in Swift',
    goal: 'The base library: math, containers, strings, the lexer and parser.',
    tasks: [
      'Write vectors, matrices, quaternions, planes and bounds as structs built on SIMD3<Float> and simd_float4x4.',
      'Port idLexer and idParser, which every text file format depends on.',
      'Unit-test each function against values produced by the C++ build.',
    ],
    doneWhen: 'All idlib tests pass and match the C++ results within float tolerance.',
  },
  {
    title: 'Files and declarations',
    goal: 'Read the game data.',
    tasks: [
      'Read .pk4 archives (zip) and build the virtual file system with search paths.',
      'Parse .mtr (materials), .def (entities), .skin and .sndshd declarations.',
      'Load images: TGA, and DXT-compressed textures as Metal textures.',
    ],
    doneWhen: 'Every declaration in base/ parses with no errors, and the counts match the C++ build.',
  },
  {
    title: 'Map viewer in Metal',
    goal: 'The first visible result: fly a camera through a real level.',
    tasks: [
      'Load .proc files: areas, portals and static world surfaces.',
      'Write a Swift app with an MTKView and a keyboard and mouse fly camera.',
      'Port portal culling (FindViewLightsAndEntities) and the depth prepass.',
      'Draw the per-light interaction pass with Metal shaders (normal map, light projection and falloff, specular), with no shadows yet.',
    ],
    doneWhen: 'Frames of a map match the golden PNGs from the same camera, apart from shadows.',
  },
  {
    title: 'Shadows and models',
    goal: 'Complete the renderer.',
    tasks: [
      'Build stencil shadow volumes from silhouette edges, plus the precomputed static shadows from .proc.',
      'Use depth-fail for volumes the camera is inside. The GPL source left it out, so write it from the published algorithm.',
      'Load md5mesh and md5anim. Skin on the CPU first, and move skinning to a compute shader later.',
      'Add material stages: blending, deforms, GUI surfaces and post-process (_currentRender).',
    ],
    doneWhen: 'Frames match the golden PNGs within a small per-pixel tolerance.',
  },
  {
    title: 'Collision, physics, sound, GUI',
    goal: 'The systems the game code depends on.',
    tasks: [
      'Port the collision model (cm): traces and contents tests against brushes and models.',
      'Port the physics classes (rigid body, actor, articulated figure).',
      'Play sound through AVAudioEngine, with spatialization and sound shaders.',
      'Port the GUI system so menus and in-world screens render and react to input.',
    ],
    doneWhen: 'Physics state after a fixed number of ticks matches the golden JSON, and the main menu works.',
  },
  {
    title: 'Script VM and game code',
    goal: 'Play the game.',
    tasks: [
      'Port the .script compiler and VM.',
      'Port the game module: entities, AI, weapons, player and triggers, one class family at a time.',
      'Run the game logic at the fixed 60 Hz tick, as the original does.',
    ],
    doneWhen: 'The first level plays from start to end, and replaying recorded player input at the fixed tick gives the same entity state as the C++ build.',
  },
]

const performanceRules = [
  'Use structs for math and geometry. A class in a hot loop means ARC retain and release on every access.',
  'Mark classes final, and avoid protocol existentials (any P) in per-frame code.',
  'Keep vertex and index data in MTLBuffer or UnsafeMutableBufferPointer, not in arrays of objects.',
  'Profile with Instruments from the map viewer phase on, not only at the end.',
]

const risks: Risk[] = [
  {
    name: 'Size',
    detail: 'The engine is large. The game module and script VM are the largest part and come last.',
  },
  {
    name: 'Exact behavior',
    detail: 'Small float or ordering differences change physics and AI. Golden-file tests catch these early.',
  },
  {
    name: 'Shaders',
    detail:
      'The original ARB programs are assembly-like. Each one must be rewritten in Metal Shading Language and checked visually.',
  },
  {
    name: 'License',
    detail: 'Any port is a derivative work: it must stay GPL-3.0 with id’s additional terms.',
  },
]

function Doom3Swift() {
  return (
    <main class={styles.page}>
      <Title>Doom 3 in Swift · Edogawa</Title>

      <header class={styles.header}>
        <p class={styles.kicker}>Plan</p>
        <h1 class={styles.title}>Doom 3 in Swift, on a MacBook</h1>
        <p class={styles.lead}>
          A plan to rewrite the{' '}
          <a href={SOURCE_REPO} target="_blank" rel="noopener noreferrer">
            Doom 3 GPL source
          </a>{' '}
          in Swift with a Metal renderer, running natively on Apple Silicon.
        </p>
      </header>

      <section class={styles.section}>
        <h2>Approach</h2>
        <p>
          A full rewrite in Swift, checked against the original. First get the C++ engine running on the Mac. Then
          rewrite module by module, bottom up, and compare each Swift module&apos;s output with the C++ one: same map,
          same camera, same input.
        </p>
        <p>
          Without that reference, a wrong shadow or an odd monster path could be a bug or just a difference, and there
          is no way to tell. The C++ build is a test tool only; it is not shipped.
        </p>
      </section>

      <section class={styles.section}>
        <h2>Before you start</h2>
        <ul class={styles.list}>
          <li>
            Game data is not in the repo. Buy Doom 3 on Steam and use its <code>base/</code> folder.
          </li>
          <li>Tools: Xcode with Swift 6, macOS 14 or later, CMake and SDL2 (for the reference build only).</li>
          <li>
            Use{' '}
            <a href={REFERENCE_FORK} target="_blank" rel="noopener noreferrer">
              dhewm3
            </a>{' '}
            for the reference build: it already fixes 64-bit and macOS issues in the original source.
          </li>
        </ul>
      </section>

      <section class={styles.section}>
        <h2>Phases</h2>
        <ol class={styles.phases}>
          <For each={phases}>
            {(phase, index) => (
              <li class={styles.phase}>
                <h3>
                  <span class={styles.phaseNumber}>{index()}</span>
                  {phase.title}
                </h3>
                <p class={styles.goal}>{phase.goal}</p>
                <ul class={styles.list}>
                  <For each={phase.tasks}>{(task) => <li>{task}</li>}</For>
                </ul>
                <p class={styles.doneWhen}>
                  <strong>Done when:</strong> {phase.doneWhen}
                </p>
              </li>
            )}
          </For>
        </ol>
      </section>

      <section class={styles.section}>
        <h2>Swift performance rules</h2>
        <p>Swift defaults are slow in tight loops. Follow these from the first line:</p>
        <ul class={styles.list}>
          <For each={performanceRules}>{(rule) => <li>{rule}</li>}</For>
        </ul>
      </section>

      <section class={styles.section}>
        <h2>Risks</h2>
        <dl class={styles.risks}>
          <For each={risks}>
            {(risk) => (
              <>
                <dt>{risk.name}</dt>
                <dd>{risk.detail}</dd>
              </>
            )}
          </For>
        </dl>
      </section>

      <section class={styles.section}>
        <h2>Out of scope</h2>
        <ul class={styles.list}>
          <li>Multiplayer and the Resurrection of Evil expansion (d3xp), until the base game plays.</li>
          <li>The built-in editors (Radiant, material and particle editors).</li>
          <li>iOS and other platforms.</li>
        </ul>
      </section>
    </main>
  )
}

export default Doom3Swift

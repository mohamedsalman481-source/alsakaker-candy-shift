# Candy Shift — original music and sound

The three world themes, Fever arrangements and thirteen event effects in `dist/audio.js` were originally composed and synthesized for **Alsakaker: Candy Shift**. All sound is generated locally with the browser's Web Audio API. There are no recordings, sampled loops, borrowed melodies, copyrighted game sounds, human voices, speech services, external sound files or network requests.

The original musical compositions, instrument synthesis and sound-effect material in this module are dedicated to the public domain under **CC0 1.0 Universal**: https://creativecommons.org/publicdomain/zero/1.0/ . This audio notice does not grant rights to family likenesses, names, character art, fonts or other visual assets.

## World themes and Fever

Each world has an original eight-bar melody and an answering passage, forming a sixteen-bar cycle. Syncopated warm bass, short offbeat chord voicings, synthesized mallets, soft snare and clap sounds, and bright filtered leads create a playful neo-funk/electropop arcade feel. Effects remain clear above the restrained music mix.

| World | Theme | Base tempo | Lead |
| --- | --- | --- | --- |
| 0 | Sugar Circuit | 114 BPM | Marimba |
| 1 | Neon Taffy | 124 BPM | Plucked triangle |
| 2 | Sky Candy Rush | 132 BPM | Soft chimes |

**Sugar Rush Fever** remixes the current world's melody and harmony at 144 BPM. Tempo and lead timbre blend smoothly, while additional offbeat mallets, hats, claps and kick accents enter. `setFever()` changes the existing music scheduler; it never starts a second timer or restarts the phrase. Leaving Fever smoothly restores the current world arrangement.

## API

```js
import CandyAudio, {CANDY_THEMES, FEVER_THEME} from './audio.js';
const audio = new CandyAudio();
audio.setTheme(0);    // Safe before audio is unlocked.
await audio.unlock(); // Call from a real pointer/keyboard gesture.
audio.play('collect');
audio.setFever(true);
audio.setFever(false);
audio.pause(true);
audio.pause(false);
audio.setMuted(true);
audio.stop();
```

Named and default `CandyAudio` exports refer to the same class. Metadata exports are English-only. `effectiveBpm` is an optional read-only getter for diagnostics.

- `unlock()` creates at most one AudioContext per instance and attempts a user-gesture resume. It resolves to false if audio is unavailable, closed or still blocked by browser audio policy. The game can continue silently.
- `setTheme(index)` bounds the world to 0–2. Calling it repeatedly with the same world preserves the phrase and scheduler. A different world fades existing music notes for 85 ms and starts its new phrase. Selecting a world preserves the current Fever target.
- `setFever(bool)` is safe before unlock, while paused, or on every update. It modifies a target mix value and does not allocate audio nodes or timers itself.
- `setMuted(true)` and `pause(true)` remove the scheduler and stop/disconnect all voices, including future scheduled notes. Their false variants resume scheduling only when the existing context is running. A user-gesture `unlock()` can resume a browser-suspended context.
- `stop()` cancels all sound, rewinds the phrase and clears Fever. It retains the context for reuse. `setTheme()` reactivates music; call `pause(false)` too if the instance was paused.
- `play(name)` requests one effect. Muted and paused instances suppress effects. An unpaused instance can play an explicit result effect after `stop()` without restarting music. For a complete result jingle, avoid immediately pausing or stopping it again.

Effects: `collect`, `perfect`, `shift`, `jump`, `land`, `hit`, `shield`, `fever`, `win`, `lose`, `unlock`, `click`, `mission`. Unknown names safely return false. Collection sounds have a 30 ms minimum interval; perfect sounds use 55 ms, Fever stingers one second, and other effects 85 ms. Short gain envelopes and a dynamics compressor keep the mix controlled, without hard-edged square-wave leads.

## Runtime checks

- One AudioContext, one 25 ms look-ahead scheduler, and a maximum of 72 simultaneous source voices.
- Browser suspension removes the scheduler. Unlock resumes from the current clock rather than scheduling missed audio after a hidden or sleeping tab.
- Natural completion and explicit cancellation both disconnect source nodes. Under artificial overload, event effects can replace a music voice rather than increase the voice count indefinitely.
- Node syntax validation passed. Lifecycle mocks simulated 100 seconds of each world, repeated theme selection, both Fever transitions, concurrent unlock, a missing browser audio API, browser suspension, pause/resume, mute/unmute and stop/restart.
- Music with normal event traffic peaked at 25–27 voices. A fifteen-second collection stress test accepted 375 collection events and peaked at 45 voices. Simultaneous event-spam testing stayed within the 72-voice cap.
- Only one context was created, with zero scheduler timers and zero source voices remaining after pause.
- These structural checks do not replace listening on a physical device. Browser gesture policies, device volume and speaker response still affect playback.

# Low Battery

CCT360 Project 3: Expressive Interfaces. Tony Ren, Fall 2026.

**Live site:** https://exctsc.github.io/low-battery/
**Repository:** https://github.com/Exctsc/low-battery

## The idea

A week in the life of a student running on empty, told through how the page behaves instead of what it says.

Everything you do costs battery: every click, key, scroll and mouse move. The week drains you faster every day, notifications keep piling up, and as the battery drops the page loses its colour, the text starts shaking and the hum gets louder. If you hit 0% the screen goes black.

The only way forward is to stop. Do nothing for 5 seconds and you start recharging. Get back to 100% and you move on to the next day. The message is the mechanic: rest isn't a break from the work, it's how you get through it.

## Scenes (6 states)

0. **Intro**: start the week at 100%
1. **Monday**: slow drain, a few notifications
2. **Wednesday (midterms)**: faster drain, more notifications
3. **Friday (group project)**: faster again
4. **Sunday, 2 AM**: fastest drain, hint to type "sleep"
5. **Rest**: full battery, calm music, run the week again

## How it meets the brief

**Unconventional navigation / content reveal**
- Stillness: an idle timer (`setTimeout`) restarts on every input. If you stay still for 5 seconds you recharge, and a full battery takes you to the next scene.
- Typing: typing the word "sleep" anywhere in the week skips straight to the rest scene.

**Dynamic behaviours**
- The battery drains on a `setInterval`, at a different rate for each scene.
- Every input costs battery (`click`, `keydown`, `wheel`, `mousemove`, `touchstart`), handled by one function, `userDidSomething()`.
- Notifications are created with `createElement` at random times (`Math.random()`) and random positions, more often each day.
- The battery number drives the look and sound: a CSS `filter` (saturation and brightness), a state class on the body (`low`, `dead`, `resting`, `calm`) and the volume of the hum.

**Animations and transitions**
- Scenes crossfade (opacity transitions with a delay).
- Notifications pop in (`@keyframes pop-in`).
- Text shakes and flickers on low battery (`@keyframes shake`, `flicker`).
- The battery glows while recharging (`@keyframes glow`).

**Responsive**
- Headings use `clamp()`, a media query at 700px resizes the layout for phones, notifications stay on screen on small widths, and `touchstart` counts as input on touch screens.

## Files

```
index.html       all six scenes, the battery, the day tracker, audio elements
css/styles.css   layout, scene colours, animations, phone layout
js/script.js     all the behaviour (scenes, battery, idle timer, notifications, sound)
audio/           hum.mp3, ping.mp3, calm.mp3
```

## Credits and references

- Fonts: Space Grotesk and Space Mono from Google Fonts (SIL Open Font License).
- Sounds: hum, ping and calm track were generated in code (Python) for this project.
- Techniques follow the CCT360 class materials (DOM, events, functions, conditionals, setTimeout/setInterval, Math.random, media).
- MDN Web Docs for reference on `setTimeout`, `clearTimeout`, CSS `filter` and `@keyframes`.
- Built with help from AI (Claude); AI use was permitted for this course.

# Visual and animation craft of 3Blue1Brown videos

Scope: morphing/transforms, continuity, easing, timing, typography, color, frame rate/resolution, Pi creatures, and what is missing from the user's hypothesis. Researched 2026-12-16. Most solid facts come from Grant Sanderson's own code repos (3b1b/manim, 3b1b/videos), which are primary sources.

## 1. What animation techniques does Grant use, and why do they feel smooth?

### Takeaway
The "morphing" feel is real and comes from three code-level defaults: (a) every animation is eased by a 5th-order polynomial `smooth` (slow start, slow end, never linear); (b) objects are transformed into their next state instead of cut/replaced, so the eye tracks identity; (c) groups are staggered with `lag_ratio`/`LaggedStart` so things arrive in a wave, not all at once. Grant's own rule sits above all of it: every movement must have a purpose tied to the math.

### Cited Findings
- ManimGL `smooth(t)` is `t^3 * (10 s^2 + 5 s t + t^2)` with `s = 1 - t`, i.e. `6t^5 - 15t^4 + 10t^3`; source comment says it is "Equivalent to bezier([0, 0, 0, 1, 1, 1])" - [3b1b/manim rate_functions.py](https://raw.githubusercontent.com/3b1b/manim/master/manimlib/utils/rate_functions.py)
- Other built-in rate functions built on `smooth`: `rush_into`, `rush_from`, `double_smooth`, `there_and_back` (go and return, used for highlights/pulses), `there_and_back_with_pause`, `wiggle` (`there_and_back(t) * sin(wiggles*pi*t)`), `running_start` (pulls back before moving, bezier with negative control point), `overshoot` (bezier control 1.5), `lingering`, `exponential_decay`, `not_quite_there`, `slow_into`, `linear`, plus `squish_rate_func(func, a, b)` to run an animation only inside a sub-window of the play time - [3b1b/manim rate_functions.py](https://raw.githubusercontent.com/3b1b/manim/master/manimlib/utils/rate_functions.py)
- Grant's repo guidance: "Use `lag_ratio` parameter for staggered animations: `FadeIn(objects, lag_ratio=0.1)`"; "Use `LaggedStart(*animations, lag_ratio=0.1)` for sequential overlapping animations"; use updaters (`add_updater`, `f_always`) so objects stay attached to each other while things move - [3b1b/videos CLAUDE.md](https://github.com/3b1b/videos/blob/master/CLAUDE.md)
- Common sequence in 3b1b code: `self.play(Write(equation))` then `self.wait()` (deliberate pauses after each beat) - [3b1b/videos CLAUDE.md](https://github.com/3b1b/videos/blob/master/CLAUDE.md)
- `TransformMatchingTex` (Manim CE) "A transformation trying to transform rendered LaTeX strings"; "Two submobjects match if their tex_string matches", so shared terms glide to their new place between equations; params `transform_mismatches`, `fade_transform_mismatches`, `key_map` (undocumented on page) - [Manim CE docs](https://docs.manim.community/en/stable/reference/manim.animation.transform_matching_parts.TransformMatchingTex.html)
- TransformMatching animations bundle per-part animations into an AnimationGroup with configurable lag_ratio, giving staggered term-by-term motion - [instagit guide on 3b1b/manim](https://instagit.com/3b1b/manim/how-to-use-transform-and-transformmatchingparts-animations-in-manim/) (secondary)
- Grant on why he built Manim: "The original thought I had in making manim was that there's so many different ways of representing functions other than graphs... use movement over time to communicate relationships between inputs and outputs" - [Lex Fridman #118 transcript, 01:49:45-01:49:54](https://lawwu.github.io/transcripts/U_6AYX42gkU.html)
- Grant: "Every movement on the screen should be deliberate, with an identifiable purpose." - [3b1b FAQ](https://www.3blue1brown.com/faq/)
- Grant (2026 interview): "Don't just have an animation for animation's sake or a visual for visual's sake... There should be an actual piece of math that is reflected in some way." - surfaced via search; reported in [Analytics India Magazine](https://analyticsindiamag.com/ai-features/now-that-ai-has-all-the-answers-3blue1browns-grant-sanderson-says-humans-must-ask-better-questions) (not opened directly)
- Grant: Manim is "designed for creating longer scenes in an object-oriented environment, with smoothness and cleanliness as defaults" (paraphrase of FAQ) - [3b1b FAQ](https://www.3blue1brown.com/faq/)
- Camera moves: 3b1b scenes access the camera via `frame = self.frame` for camera operations (pans, zooms, 3D reorientation) - [3b1b/videos CLAUDE.md](https://github.com/3b1b/videos/blob/master/CLAUDE.md)
- Workflow: `checkpoint_paste()` to iterate on a part of a long scene interactively; ManimGL rewritten with shaders so it is "live and actually interactive while you're coding it" - [3b1b/videos CLAUDE.md](https://github.com/3b1b/videos/blob/master/CLAUDE.md); [Lex #118, 01:52:00](https://lawwu.github.io/transcripts/U_6AYX42gkU.html); demo video [How I animate 3Blue1Brown](https://www.3blue1brown.com/lessons/manim-demo/)

#### Why it works (perception)
- Object constancy: an element that represents one thing "can be tracked visually through the transition", which "lessens the cognitive burden by using preattentive processing of motion rather than sequential scanning of labels" - [Mike Bostock, Object Constancy](https://bost.ocks.org/mike/constancy/). This is exactly what Transform / TransformMatchingTex provide vs. a cut.
- "Nothing in nature moves linearly"; linear motion feels "robotic and unnatural... users find jarring"; ease-in-out (slow start and end) creates contrast that is "quite satisfying" - [web.dev, Basics of easing](https://web.dev/articles/the-basics-of-easing)
- Easing gives the viewer time to process what is happening - [Adobe, easing](https://www.adobe.com/uk/creativecloud/animation/discover/easing.html)

### Inferences
- `6t^5 - 15t^4 + 10t^3` has zero velocity AND zero acceleration at both ends (it is the classic "smootherstep"), which is smoother than common CSS ease-in-out (cubic). This is likely a large part of why 3b1b motion never looks jerky even at 30fps.
- Default 3b1b "feel" = smooth easing + ~1s run_time default + `self.wait()` beats + lag_ratio staggering. Copying only Transform without these defaults will not reproduce the feel.

### Gaps
- No source found where Grant states default run_time values or explains choosing `smooth` specifically (ManimGL default wait time is 1.0 per config; default run_time not checked).
- Full transcript of the "How I animate 3Blue1Brown" demo not read (page has only video).

## 2. Typography and color conventions

### Takeaway
3b1b look = pure black background, CMU Serif (Computer Modern Unicode, the TeX font) for both math and text, LaTeX equations whose symbols are colored by meaning (`t2c`), and Manim's muted 5-shade palette (BLUE_E..A etc.) with saturation boosted 1.5x. Color is semantic and consistent: same thing = same color across the whole video.

### Cited Findings
- 3b1b production config: `background_color: "#000000"`, `font: "CMU Serif"`, tex `template: "default"`, `saturation: 1.5`, `alignment: "CENTER"`, `resolution: (3840, 2160)`, `fps: 30` - [3b1b/videos custom_config.yml](https://raw.githubusercontent.com/3b1b/videos/master/custom_config.yml)
- ManimGL library defaults (not what the channel uses): background `#333333`, font `Consolas`, alignment LEFT, stroke width 4.0, stroke color `#DDDDDD` - [3b1b/manim default_config.yml](https://raw.githubusercontent.com/3b1b/manim/master/manimlib/default_config.yml)
- Exact Manim color constants (E darkest -> A lightest) - [3b1b/manim default_config.yml](https://raw.githubusercontent.com/3b1b/manim/master/manimlib/default_config.yml):
  - BLUE: E `#1C758A`, D `#29ABCA`, C `#58C4DD` (=BLUE), B `#9CDCEB`, A `#C7E9F1`
  - TEAL: E `#49A88F`, D `#55C1A7`, C `#5CD0B3`, B `#76DDC0`, A `#ACEAD7`
  - GREEN: E `#699C52`, D `#77B05D`, C `#83C167`, B `#A6CF8C`, A `#C9E2AE`
  - YELLOW: E `#E8C11C`, D `#F4D345`, C `#FFFF00`, B `#FFEA94`, A `#FFF1B6`
  - GOLD: E `#C78D46`, D `#E1A158`, C `#F0AC5F`, B `#F9B775`, A `#F7C797`
  - RED: E `#CF5044`, D `#E65A4C`, C `#FC6255`, B `#FF8080`, A `#F7A1A3`
  - MAROON: E `#94424F` ... C `#C55F73`; PURPLE: E `#644172` ... C `#9A72AC`
  - GREY: E `#222222`, D `#444444`, C `#888888`, B `#BBBBBB`, A `#DDDDDD`
  - GREY_BROWN `#736357`, DARK_BROWN `#8B4513`, LIGHT_BROWN `#CD853F`, PINK `#D147BD`, ORANGE `#FF862F`
- Color-as-meaning rule from Grant's repo: "Consistent color schemes: earth=BLUE, sun=YELLOW, mathematical variables get specific colors"; "Use text-to-color mapping for mathematical expressions: `Tex(formula, t2c={"x": BLUE, "y": RED})`"; use `Tex()` with raw strings for LaTeX - [3b1b/videos CLAUDE.md](https://github.com/3b1b/videos/blob/master/CLAUDE.md)
- Layout rule: use `.arrange()`, `.next_to()`, `.move_to()` and VGroups rather than manual coordinates - [3b1b/videos CLAUDE.md](https://github.com/3b1b/videos/blob/master/CLAUDE.md)
- CMU Serif is the Unicode extension of Computer Modern, the original TeX typeface - [Wikipedia, Computer Modern](https://en.wikipedia.com/wiki/Latin_Modern)
- Viewer critique: 3b1b plain text looks like LaTeX but is "fake LaTeX" (wrong apostrophe, no ligatures) - i.e. it is CMU Serif via the Text class, not TeX-typeset - [social post](https://friends.grishka.me/posts/914970) (low-authority, but consistent with `font: "CMU Serif"` in config)
- Third-party style summaries: dark background with blue-to-yellow highlights, term-by-term equation animation, smooth transforms - [QuantumSketch blog](https://blog-quantumsketch.pages.dev/how-to-animate-like-3blue1brown/) (marketing blog); a fan skill uses `#1c1c1c` bg, blue `#3b82f6` / gold `#fbbf24` accents, blue=positive, red=negative, gray=zero - [subinium 3b1b-style-animation-skill README](https://cdn.jsdelivr.net/gh/subinium/3b1b-style-animation-skill@main/README.md). Note: these fan values do NOT match 3b1b's real config (#000000, Manim palette).

### Inferences
- Serif math font on pure black reads as "textbook, but calm"; matching text font to math font removes visual seams between prose and equations.
- `saturation: 1.5` on black explains why 3b1b colors look richer than default Manim renders; copycats using `#333333` or pure Manim defaults look flatter.
- Color coding lets the viewer map symbols to on-screen objects without reading labels (same preattentive argument as object constancy).

### Gaps
- No primary source where Grant explains why black vs. dark grey, or why CMU Serif. No source on standard font sizes/margins in his scenes.

## 3. Frame rate and resolution

### Takeaway
3b1b renders at 4K (3840x2160) and 30fps per his own repo. The user's "number of frames matters" idea is weaker than assumed: smoothness comes mostly from easing curves and continuous transforms, not 60fps. Manim CE's high presets default to 60fps.

### Cited Findings
- `resolution: (3840, 2160)`, `fps: 30` - [3b1b/videos custom_config.yml](https://raw.githubusercontent.com/3b1b/videos/master/custom_config.yml); restated "Camera resolution: 4K (3840x2160) at 30fps" - [3b1b/videos CLAUDE.md](https://github.com/3b1b/videos/blob/master/CLAUDE.md)
- ManimGL library default fps 30; presets 480p/720p/1080p/4K - [3b1b/manim default_config.yml](https://raw.githubusercontent.com/3b1b/manim/master/manimlib/default_config.yml)
- Manim CE presets: -qm 1280x720 30fps, -qh 1920x1080 60fps, -qp 2560x1440 60fps, -qk 3840x2160 60fps - [Manim CE output settings](https://docs.manim.community/en/stable/tutorials/output_and_config.html)
- Claim that ManimGL "delivering smooth 60fps animations" via OpenGL refers to live preview, secondary blog - [brightcoding blog](https://blog.brightcoding.dev/2026/06/29/manimgl-create-stunning-math-videos-programmatically) (low authority)

### Inferences
- 4K render then YouTube downscale gives very crisp thin lines and text (anti-aliasing benefit); resolution likely matters more for the "clean" look than fps.
- 60fps still helps for fast camera moves; for typical slow eased motion, 30fps is enough (Grant ships at 30).

### Gaps
- Could not confirm frame rate of actual YouTube uploads (no metadata source). Config could be overridden per video.

## 4. What viewers/animators call the "secret sauce"; Pi creatures

### Takeaway
Sources rarely credit visuals alone. Grant and commentators point to: visual is the story/mystery, concrete example before abstraction, every motion purposeful, custom programmatic tool that matches math, huge production effort. Pi creatures add personality and a calm, friendly tone; they are also part of the brand.

### Cited Findings
- Grant: "The visual is heavily intertwined into the story, it is the prompt, it is that mystery that needs to be addressed."; "That bit of curiosity is the hook of the video."; resist "the temptation to start with the general abstract thing" - [Dropbox blog](https://blog.dropbox.com/topics/work-culture/grant-sanderson-channels-his-passion-for-math-into-marvelously-i)
- Grant: "Topic choice matters way more than production quality"; "Never start with definitions"; use normal video editing software for as much as possible, Manim is "just a tool for making individual clips"; music mostly by Vincent Rubinetti - [3b1b FAQ](https://www.3blue1brown.com/faq/)
- Grant: "a meaningful part of the value to add is not just the technology, but to give the story around it"; decide "what's the interesting thing to walk through" - [Lex #118, 18:04-18:18](https://lawwu.github.io/transcripts/U_6AYX42gkU.html)
- Grant: only use programmatic animation where it fits; for simple stuff "use Desmos, use Grapher, use Geogebra"; "If it's just like writing some text on the screen or shifting around objects... You'd be a lot simpler" - [Lex #118, 01:49-01:50](https://lawwu.github.io/transcripts/U_6AYX42gkU.html)
- HN commenters on the Manim demo: "I'm amazed at how much production goes into each of his videos" (1-6); "There is an insane amount of effort that goes into producing high-quality videos" (doe_eyes); praise for Pi creature "Eyebrow game" (pishpash) - [HN 41818779](https://news.ycombinator.com/item?id=41818779)
- Pi creatures: Grant says the channel name relates to them ("Because they're like pi creatures") - [Numberphile podcast PDF](https://www.numberphile.com/s/The-Hope-Diamond-with-3blue1brown.pdf); he frames math as storytelling with characters - [Stanford Daily](https://www.stanforddaily.com/2020/01/24/3blue1brown-creator-grant-sanderson-15-talks-engaging-with-math-using-stories-and-visuals); a viewer felt "calm and happy" watching "cute little animated pi characters" - [Dropbox blog](https://blog.dropbox.com/topics/work-culture/grant-sanderson-channels-his-passion-for-math-into-marvelously-i)

### Inferences
- Pi creatures act as stand-ins for the viewer (asking confused questions), giving emotional beats between dense math.

### Gaps
- No Reddit r/3Blue1Brown or r/manim thread found with a detailed visual breakdown; HN thread mostly off-topic. No primary source where Grant explains Pi creature design reasoning.

## 5. Is the user's hypothesis right, and what is missing?

### Takeaway
Mostly right on 3 of 4: morphing (Transform/TransformMatchingTex), smooth transitions, and clean type are core and verifiable in code. Frame count is the weak point (3b1b ships 30fps; easing does the work). Missing: easing curves themselves, staggered timing (lag_ratio), semantic consistent color, pure black + boosted saturation, 4K render, pauses (`wait`), camera moves, Pi creatures, music (Rubinetti), voice, and above all story/purpose - Grant says topic and narrative beat production quality.

### Cited Findings
- Morph/transform and continuity - [Manim CE TransformMatchingTex](https://docs.manim.community/en/stable/reference/manim.animation.transform_matching_parts.TransformMatchingTex.html); [Bostock](https://bost.ocks.org/mike/constancy/)
- Smooth easing defaults - [rate_functions.py](https://raw.githubusercontent.com/3b1b/manim/master/manimlib/utils/rate_functions.py)
- Font/color/bg/saturation/4K/30fps - [custom_config.yml](https://raw.githubusercontent.com/3b1b/videos/master/custom_config.yml)
- Purpose and story over polish - [3b1b FAQ](https://www.3blue1brown.com/faq/); [Dropbox blog](https://blog.dropbox.com/topics/work-culture/grant-sanderson-channels-his-passion-for-math-into-marvelously-i)

### Inferences
- Practical recipe: black bg, CMU Serif, t2c color by meaning, Transform instead of FadeOut/FadeIn, `smooth` easing, `lag_ratio` ~0.1 for groups, `wait()` after each idea, 4K render; 30fps acceptable, 60fps optional.

### Gaps
- No controlled study found on 3b1b specifically; perception claims come from general motion/visualization sources.

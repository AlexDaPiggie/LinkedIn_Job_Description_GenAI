# Storytelling, pedagogy and production workflow behind 3Blue1Brown-style explainers

Researched 2026-12-16. Most claims come from Grant Sanderson's own words on 3blue1brown.com and in podcasts. Where a claim comes from a secondary summary, it is marked "(secondary)".

## 1. What does Grant Sanderson say about his own process?

### Takeaway
Grant writes and animates the videos himself. Animation is programmatic, in his own Manim. He lays the animations out on a timeline, records the voiceover after that, and then spends about a day on final editing. He treats the editing cuts as part of his thinking, so he doesn't hand them off. Ideas grow for years, and he tests explanations on real people and on Patreon early viewers.

### Cited Findings
- **Solo production:** The videos are mostly Grant's own work. When asked if the process is mostly him, he said "Yes." - [Dwarkesh Podcast](https://www.dwarkesh.com/p/grant-sanderson)
- **Order of work:** He lays out "all of the animations and stuff that I want in a timeline," then records the voiceover. Editing after that takes "like a day." - [Dwarkesh Podcast](https://www.dwarkesh.com/p/grant-sanderson)
- **Why he doesn't use an outside editor:** Each cut is how he works out "what I want the final piece to be," which would be hard to hand off. - [Dwarkesh Podcast](https://www.dwarkesh.com/p/grant-sanderson)
- **Code is his storyboard:** He says he can't describe what he wants on screen "except to do so in code." Writing it out in English would be harder. He doesn't write a separate prose storyboard. - [Dwarkesh Podcast](https://www.dwarkesh.com/p/grant-sanderson)
- **Throwaway scene code:** Scene code is "not meant to be editable in hindsight... a one and done deal." - [Dwarkesh Podcast](https://www.dwarkesh.com/p/grant-sanderson)
- **Manim is inefficient for him:** He calls Manim "strikingly inefficient" as a video-making tool. If he had known the goal from the start, he would likely have begun with existing tools. - [Dwarkesh Podcast](https://www.dwarkesh.com/p/grant-sanderson)
- **Manim only makes clips:** The FAQ says Manim "is just a tool for making individual clips to be edited together later." It recommends "traditional video-editing software for as much as you can" but doesn't name an editor. - [3b1b FAQ](https://www.3blue1brown.com/faq/)
- **Interactive iteration:** In the Ben Sparks demo, he runs highlighted code inside an embedded IPython session that keeps the scene's state. A "checkpoint paste" feature restores the state at a comment marker before re-running a block. He calls being able to "highlight the code and see what the code does" "a fundamental change to the workflow." The alternative is rendering a full MP4 every time. - [3b1b lesson page](https://www.3blue1brown.com/lessons/manim-demo/); details are from a (secondary) summary: [vault notes](https://hq-raydata-co.pages.dev/vault/06-reference/2026-04-20-3blue1brown-manim-demo-ben-sparks/)
- **AI in his workflow:** He used ChatGPT for SciPy `solve_ivp` boilerplate. He doesn't use Copilot in Manim: "I know what I want to do and it doesn't quite know what I want to do." - (secondary) [vault notes](https://hq-raydata-co.pages.dev/vault/06-reference/2026-04-20-3blue1brown-manim-demo-ben-sparks/). On Dwarkesh he said LLMs haven't helped much with animation code because the output is "something about how it looks." - [Dwarkesh](https://www.dwarkesh.com/p/grant-sanderson)
- **Writing depends on video type:** "Problem solving videos are the most fun to write, and they write themselves." For expository videos he asks, "what is the end point here, and what is the start point?" - [Perell podcast](https://perell.com/podcast/grant-sanderson-math-for-the-masses)
- **Research and notes:**
  - Research is ambient: "reading books or being willing to get caught into a rabbit hole of an interesting question." - [Perell](https://perell.com/podcast/grant-sanderson-math-for-the-masses)
  - "the seeds of it sit years before the production process started." - [Perell](https://perell.com/podcast/grant-sanderson-math-for-the-masses)
  - Notes are often a "literal pad of paper and pencil, just scraps at the side of the computer." - [Perell](https://perell.com/podcast/grant-sanderson-math-for-the-masses)
- **Testing on people:** He gives one-on-one sample lessons to "explain something, and then get an instinct for what excites the person, what confuses them." - [Perell](https://perell.com/podcast/grant-sanderson-math-for-the-masses)
- **Patreon early access:**
  - The site says supporters get early access to new videos and "provide essential feedback to refine their final form." - [3b1b support page](https://www.3blue1brown.com/support) (as surfaced by search)
  - On questions about early releases, he says: "I'll try my best to either answer in the Patreon comments or, better yet, to incorporate an answer to the question in the final version." - [3b1b thanks/Patreon page](https://www.3blue1brown.com/thanks) (as surfaced by search)
  - He moved Patreon to per-month billing, with no sponsors. - [Patreon post 2022](https://www.patreon.com/posts/60009177)
- **Team:** The channel is no longer purely solo. The FAQ lists:
  - Paul Dancstep: animation and writing
  - Aaron Gostein and Nishad Deulkar: animation
  - Mitchell Zemil and Claire Vermillion: illustration and animation
  - Vincent Rubinetti: music (most of it) and web development
  - Grant wrote the piano pieces for the Linear Algebra and Calculus series.
  - Source: [3b1b FAQ](https://www.3blue1brown.com/faq)
- **Purpose of visuals:** "Don't just have an animation for animation's sake or a visual for visual's sake... There should be an actual piece of math that is reflected in some way." - (secondary) [Analytics India Mag interview](https://analyticsindiamag.com/ai-features/now-that-ai-has-all-the-answers-3blue1browns-grant-sanderson-says-humans-must-ask-better-questions)

### Inferences
- The likely pipeline is:
  1. Ideas grow for years.
  2. He researches and writes, trying explanations on people.
  3. He codes the animations in Manim, scene by scene, iterating interactively. The code doubles as the storyboard.
  4. He assembles the animations on an editor timeline.
  5. He records the voiceover to that timeline.
  6. He does a final edit of about a day.
  7. Patrons see an early-access cut, and feedback can change the final version.
- Writing (steps 2-3) and animation are intertwined. This is not a strict script-then-storyboard handoff.

### Gaps
- **Time per video:** A search snippet attributed this quote to the 3b1b FAQ: "typically several weeks... I often go through many drafts and try to test it out on people when possible." Two direct fetches of the FAQ did not show that text, and an exact-phrase search did not find it. Treat as unverified, possibly from an older FAQ version. The only verified quote is "Videos take a lot of time." - [Perell](https://perell.com/podcast/grant-sanderson-math-for-the-masses)
- **Editing and audio tools:** I found no source naming his video editor (Premiere, Final Cut, DaVinci Resolve, etc.), his microphone, or his recording setup.
- **Other podcasts:** Lex Fridman #64 and #118 transcripts couldn't be fetched (karpathy.ai lexicap pages returned other content, and the swellai transcript returned 404). The Tim Ferriss, Numberphile and Joy of Why episodes were not reached.
- **Dwarkesh:** The episode has a section "How Grant makes videos" at 1:05:12. Most of the findings above came from it, but the last ~5k characters of the transcript were not read.

## 2. What makes an explainer good, per SoME and Grant's advice?

### Takeaway
The official SoME criteria are clarity, motivation (early, and at every step), novelty, and memorability. Grant's repeated advice:
- concrete before abstract, with the key example first and definitions as the end point
- topic choice beats production polish, but good audio matters
- be niche, with empathy for a specific audience
- every on-screen movement must have a purpose
- visuals should come before formal language

### Cited Findings
- **SoME1 criteria:**
  - Clarity: "Jargon should be explained," with empathy for newcomers.
  - Motivation: give viewers a reason to care "within the first 30 seconds."
  - Novelty: "an experience they might otherwise not have."
  - Memorability: "easy to remember even several months later."
  - Length: the core substance should show in "a 5-10 minute view."
  - Source: [SoME1 announcement](https://3blue1brown.com/blog/some1)
- **SoME1 winners:** They showed "clarity, strong motivation, compelling choices of topic matter, and non-obvious insights." "None were perfect." Grant warns that judges may favor "visual pizzazz" over these principles, and that upvotes can punish niche content. - [SoME1 results](https://www.3blue1brown.com/some1-results)
- **SoME2 criteria:** The same four (motivation, clarity, novelty, memorability). "Microscale motivation" (each new step feels justified) matters as much as macroscale motivation (why the topic matters). A great hook means nothing without clarity. - (secondary summary) [podwise summary of SoME2 results video](https://podwise.ai/episodes/1847815); [glasp summary](https://glasp.co/youtube/cDofhN-RJqg). The official [SoME2 blog](https://www.3blue1brown.com/blog/some2) only points to the video for the criteria.
- **SoME3 judging:** There is no single standard of a "generally good" explainer, because quality depends on the audience. A good explainer motivates each step, even when that step isn't the most efficient. - (secondary) [podwise](https://podwise.ai/episodes/1232048)
- **FAQ advice for new creators (verbatim):**
  - "Just start. Begin iterating and receiving feedback before overthinking it."
  - "Concrete before abstract. Give examples before general frameworks. Open with the key exercise; don't put it at the end."
  - "Topic choice matters way more than production quality. That said, get a good microphone and learn how to use it."
  - "Be niche."
  - "Be wary of pattern matching from creators outside your genre."
  - "In math especially, topic definitions should not be seen as a starting point, but an ending point."
  - "Always ask what picture or visual you could use to elucidate a topic."
  - "Every movement on the screen should be deliberate, with an identifiable purpose."
  - Source: [3b1b FAQ](https://www.3blue1brown.com/faq/)
- **Audio:** In his SoME1 advice, Grant noted that many of his own early videos have poor sound. - (as surfaced by search) [3b1b thanks page](https://www.3blue1brown.com/thanks)
- **Understanding and audience:**
  - A good explanation walks the learner "from the feeling of not understanding up to the feeling of understanding."
  - The best explanation "depends heavily on the individual who's learning."
  - Aiming for "too large an audience" yields content "best for no one."
  - Source: [Dwarkesh](https://www.dwarkesh.com/p/grant-sanderson)
- **Discovery framing:** Essence of Calculus aims to make the core ideas feel like the viewer could have rediscovered them. Visual-first explanation "can give learners a sense of ownership" before formal names arrive. A concrete example should "earn the abstraction." - (secondary compilation) [Antoine Buteau, Lessons from Grant Sanderson](https://www.antoinebuteau.com/lessons-from-grant-sanderson/), citing the [Essence of Calculus page](https://www.3blue1brown.com/lessons/essence-of-calculus/), [Stanford Daily](https://stanforddaily.com/2020/01/24/3blue1brown-creator-grant-sanderson-15-talks-engaging-with-math-using-stories-and-visuals/) and a [Dropbox profile](https://blog.dropbox.com/topics/work-culture/grant-sanderson-channels-his-passion-for-math-into-marvelously-i)
- **Story:** His TEDx talk argues for giving technical explanations "characters, mystery, emotion and resolution." - (secondary) [Buteau](https://www.antoinebuteau.com/lessons-from-grant-sanderson/) citing [TEDx talk](https://www.youtube.com/watch?v=s_L-fp8gDzY); [3b1b TEDx lesson](https://www.3blue1brown.com/lessons/tedx-talk)
- **Story over usefulness:** "We are not coming from a motivation of usefulness." Motivation comes from story and intrinsic delight. - (as surfaced by search) [Stanford Daily](https://stanforddaily.com/?p=1162827)
- **Motivation is the hard part:** The real challenge "is not explanation, but motivation." - (secondary) [Analytics India Mag](https://analyticsindiamag.com/ai-features/now-that-ai-has-all-the-answers-3blue1browns-grant-sanderson-says-humans-must-ask-better-questions)

### Inferences
- The "3b1b feel" comes mostly from narrative structure, not visual style:
  - a motivating puzzle or question up front
  - a concrete case
  - step-by-step justified moves (microscale motivation)
  - the general rule or definition arriving last, as a reward
- Morphing transitions serve this structure by visually linking the concrete case to the abstraction.

### Gaps
- I could not read a verbatim transcript of the SoME2 "What makes a great math explanation?" video. Points from it come from third-party summaries.
- The Nicky Case comic referenced in the SoME1 post is image-only and was not read.

## 3. Typical workflow and tools per step (script -> storyboard -> animation -> voice -> edit)

### Takeaway
Grant's verified order:
1. Write and develop the idea.
2. Animate in code, scene by scene.
3. Lay the animations out on an NLE (non-linear video editor) timeline.
4. Record the voiceover.
5. Edit for about a day.
6. Release early access to patrons.
7. Make the final release.

Tools: Manim (3b1b version, or Community Edition for newcomers), a traditional video editor (unnamed), a good microphone, and music by Vincent Rubinetti. Desmos, GeoGebra, Blender and After Effects are recommended where they fit better.

### Cited Findings
- **Animation order:** He arranges animations on a timeline, then records the VO, then spends about a day editing. - [Dwarkesh](https://www.dwarkesh.com/p/grant-sanderson)
- **Each scene is a Python class:** "all of the scenes that I edit together take the form of a class in Python... inside a certain method of that called construct, this is where all the code that renders stuff is going to live." - (as surfaced by search, quoting the demo) [3b1b manim-demo](https://www.3blue1brown.com/lessons/manim-demo/). The demo code is in the 3b1b videos repo under `_2024/manim-demo/`.
- **Manim versions:**
  - His version is "a testing ground where I try to quickly put new things together while developing videos."
  - The Community Edition is the stable fork he recommends for newcomers.
  - Use Manim only where code adds value. Consider Desmos or GeoGebra for simpler needs, and Blender or After Effects for non-mathematical animation.
  - Source: [3b1b FAQ](https://www.3blue1brown.com/faq)
- **Fast iteration:** Beginners should preview at low quality (`-pql`) while building and render at high quality (`-pqh`) only for the final. Building scenes beats reading docs. - [dev.to, 5 years of Manim](https://dev.to/sohaibhasan/i-spent-5-years-making-math-animations-in-python-heres-everything-i-wish-i-knew-on-day-one-5054)

### Inferences
- Grant's own order (animation timeline before voice) differs from the "script -> TTS/VO -> animate to fit audio" pipeline that manim-voiceover encourages (see section 4). Both work. VO-last gives the speaker the visuals to react to. VO-first makes timing code-driven and reproducible.

### Gaps
- I found no source showing whether Grant writes a full prose script before coding, or how close the final narration stays to it. The Dwarkesh quote suggests code stands in for the storyboard but says nothing about narration text.
- The video editor and DAW (audio editing software) are unknown.

## 4. How narration timing interacts with animation

### Takeaway
Grant syncs by hand. He records the voiceover against an animation timeline and cuts in the editor. For code-driven sync, the Manim Community plugin `manim-voiceover` wraps animations in `with self.voiceover(text=...) as tracker:`, which lets you:
- set `run_time=tracker.duration` so an animation lasts as long as its narration
- trigger an animation at a specific word with `<bookmark mark='X'/>` and `wait_until_bookmark`
- auto-wait when the narration outlasts the animations

### Cited Findings
- **Duration tracking:** The tracker gives the total or remaining voiceover duration. "The duration of the animation is received from the audio file and passed to the tracker automatically." - [manim-voiceover quickstart](https://voiceover.manim.community/en/stable/quickstart.html)
- **Auto-wait:** "If the voiceover hasn't finished by the end of the animation, Manim will wait until it finishes." - [manim-voiceover quickstart](https://voiceover.manim.community/en/stable/quickstart.html)
- **Bookmarks:** "Bookmarks allow you to trigger an animation at a specific word in the voiceover." The API includes `time_until_bookmark(mark, buff=0, limit=None)`. - [quickstart](https://voiceover.manim.community/en/stable/quickstart.html); [API reference](https://voiceover.manim.community/en/stable/api.html)
- **Official guide:** Manim CE documents this workflow. - [Manim CE guide: Adding Voiceovers](https://docs.manim.community/en/stable/guides/add_voiceovers.html)
- **Known bug:** Bookmark errors such as "There is no <bookmark mark=...>" are reported. - [GitHub issue #75](https://www.github.com/ManimCommunity/manim-voiceover/issues/75)
- **Local TTS option:** There is a third-party variant built on a local TTS model (Kokoro-82M). - [kokoro-manim-voiceover on PyPI](https://pypi.org/project/kokoro-manim-voiceover)
- **Per-slide voice requests:** For presentation-style decks there is a manim-slides feature request for per-slide voice. - [manim-slides issue #258](https://www.github.com/jeertmans/manim-slides/issues/258)
- **Waits in practice:** Beginner guides insert `self.wait()` between steps so each change registers, without guidance on how long. - [dev.to](https://dev.to/sohaibhasan/i-spent-5-years-making-math-animations-in-python-heres-everything-i-wish-i-knew-on-day-one-5054)

### Inferences
- A practical hybrid for a user who records their own voice (no AI voice):
  1. Write the script.
  2. Record it per scene.
  3. Measure clip lengths, or use manim-voiceover with a recorder service or pre-recorded audio.
  4. Set `run_time` and `wait` values from those lengths.
  5. Do the final assembly in an NLE.
- Leave short holds after each key reveal so viewers can absorb it, which matches the "deliberate movement" rule.

### Gaps
- I found no measured guidance (seconds per idea, words per minute) on pacing for 3b1b-style videos.

## 5. Common beginner mistakes when imitating 3b1b

### Takeaway
Grant himself names the main traps:
- valuing "visual pizzazz" over clarity and motivation
- animation for its own sake
- starting with definitions
- aiming at too broad an audience
- copying creators from other genres
- neglecting audio

Community feedback adds text that changes too fast and slow render-iterate loops. Mayer's multimedia principles support these rules from learning research.

### Cited Findings
- **Pizzazz over principles:** Judges may favor "visual pizzazz" over the principles of clarity and motivation. - [SoME1 results](https://www.3blue1brown.com/some1-results)
- **Purposeless motion and starting with definitions:**
  - "Every movement on the screen should be deliberate, with an identifiable purpose."
  - Definitions are "an ending point," not a starting point.
  - "Be wary of pattern matching from creators outside your genre."
  - Source: [3b1b FAQ](https://www.3blue1brown.com/faq/)
- **Visuals for their own sake:** "Don't just have an animation for animation's sake." - (secondary) [Analytics India Mag](https://analyticsindiamag.com/ai-features/now-that-ai-has-all-the-answers-3blue1browns-grant-sanderson-says-humans-must-ask-better-questions)
- **Too broad an audience:** Content aimed at "too large an audience" ends up "best for no one." - [Dwarkesh](https://www.dwarkesh.com/p/grant-sanderson)
- **Talking down:** Don't talk down to learners. Treat clarity as part of rigor. - (secondary) [Buteau](https://www.antoinebuteau.com/lessons-from-grant-sanderson/), citing Grant's ["Pedagogical curse" lecture](https://www.youtube.com/watch?v=UOuxo6SA8Uc)
- **Text pacing:** An r/manim viewer commented on a first video: "a bit too fast text change some places, especially during parallel writing." - [r/manim thread (redlib mirror)](https://redlib.hackliberty.org/r/manim/comments/1jc2xsn/made_my_first_manim_video_for_a_class_project)
- **Rendering mistake:** Rendering at high quality on every iteration is a common beginner mistake. - [dev.to](https://dev.to/sohaibhasan/i-spent-5-years-making-math-animations-in-python-heres-everything-i-wish-i-knew-on-day-one-5054)
- **Mayer's principles** (general research, not 3b1b-specific):
  - Signaling: "People learn better when cues that highlight the organization of the essential material are added." - [UNH summary of Mayer](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf); [NUS summary](https://medicine.nus.edu.sg/medixperience/scholarly-article/mayers-12-principles-of-multimedia-instruction/)
  - Segmenting: break content into learner-paced chunks or chapters. - [Dartmouth: Mayer's 12 principles](https://services.dartmouth.edu/TDClient/1806/Portal/KB/PrintArticle?ID=171655); [UCSD instructional multimedia](https://digitallearning.ucsd.edu/instructors/online-teaching-essentials/multimedia.html)
  - Other principles in the same lists: redundancy (don't put narrated text verbatim on screen), coherence (cut extraneous material), temporal and spatial contiguity, and the voice principle (human voice over machine voice). - [Dartmouth](https://services.dartmouth.edu/TDClient/1806/Portal/KB/PrintArticle?ID=171655)

### Inferences
- The user's view (morphing, transitions, clean type, frame rate) covers real but secondary factors. Every source puts motivation, concrete-first structure and purposeful visuals ahead of polish.
- Morphing transitions work in 3b1b largely because they act as Mayer-style signaling and contiguity: they show where an object or symbol came from, so viewers keep continuity.
- Minimal on-screen text is consistent with the redundancy principle. Grant narrates, and the screen shows the math rather than restating the words.

### Gaps
- I found no Reddit or HN thread specifically cataloguing "3b1b clone" mistakes. The above is assembled from Grant's warnings plus scattered community comments.
- I found no peer-reviewed study testing 3b1b videos against Mayer's principles.
- The Dartmouth and UCSD pages were not opened, so the redundancy, coherence, contiguity and voice principles come from general knowledge of Mayer's list and search snippets, not text read in full.

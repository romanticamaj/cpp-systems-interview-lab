# C++ Systems Interview Lab

Approved by user on 2026-11-16. Build a professional Traditional Chinese static tutorial in ~/cpp-systems-interview-lab with five Git submodules. Native implementation in this session.

## Design
12 ordered lessons: thread lifetime, races, mutex/RAII, deadlock, CV, concurrent APIs, atomics, inheritance, CRTP, real-time scheduling, ISR/priority inversion, bounded queue capstone. Each lesson explains a concrete problem, invariant, small original C++17 example, reasoning, traps, exercise, revealable answer and interview response. Include exact upstream source links and independent standards references. Original examples carry their own authorship; do not copy textbook listings into tutorial snippets.

## Presentation
Offline index.html with local CSS/JS and no remote fonts or frameworks. White paper, navy navigation, blue accent, readable Traditional Chinese, generous code area, responsive sidebar, progress stored locally with an in-memory fallback. One lesson at a time; keyboard-operable navigation and semantic HTML. Never claim progress equals mastery or guarantee an interview result.

## Sources and verification
Submodules: anthonywilliams/ccia_code_samples, remzi-arpacidusseau/ostep-code, ckormanyos/real-time-cpp, bradfa/tlpi-dist, mpoullet/tmplbook. Preserve upstream licenses and pin gitlinks. Show local paths and pinned GitHub links. Runnable original snippets compile under C++17; clearly label intentionally unsafe examples and platform-only readings. Test bounded-queue shutdown, draining, full/empty and concurrent delivery. Browser-check navigation, persistence, mobile overflow and offline file opening.

## Approaches
Selected: static HTML plus small JS, suited to local reading and transparent code. A framework app adds a build dependency without improving this handbook. Markdown alone loses integrated sequential navigation and revealable answers.

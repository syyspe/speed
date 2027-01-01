# Found along the way — 003-zero-when-still

- `.claude/autopilot/before.py:38`: the proof page has no "before" shots when
  the branch adds a unit test for a new source file. The test is copied onto
  the old code, where the file it imports doesn't exist, so the `tsc -b` in the
  e2e build fails and no test runs. The page then says "the run on the old code
  has no test of that name", which hides the build error. (found in Ship)

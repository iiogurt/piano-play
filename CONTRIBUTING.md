# Contributing

## Work on a change

1. Branch from `main`, with a short name such as `feat/key-signatures` or `fix/pad-timing`.
2. Run `npm install`, then `npx playwright install chromium` once.
3. Make the change and run `npm test`.
4. Add a line under **Unreleased** in `CHANGELOG.md` if someone using the app would notice it.
5. Open a pull request. Tests run by themselves.

## Versions

- **Patch** (0.2.1): fixes
- **Minor** (0.3.0): new features
- **Major** (1.0.0): the app is stable, or saved progress stops loading

## Release

On an up-to-date `main`:

```bash
npm version minor -m "Release %s"
```

```bash
git push --follow-tags
```

The first command updates the version in the app and dates the changelog. The tag then runs the tests and creates the GitHub release with its notes and a ZIP. You can also start it from the Actions tab: choose **Release**, then **Run workflow**. Pushing `main` updates the website.

# Developer guide: Running and accessing the application

## Requirements

This project has the following requirements for the developer's/virtual machine:

- `node` version 18 or higher
- `npm` for package management on a developer's machine

## Setup

To install necessary dependencies and automatic commit linting for development, run
`npm run setup-repo`.

## Beta-releases

Frontend shared packages support beta-releases so that we can test library code on real projects
before officially making a feature stable and merging to main. This lets us make sure we can have
rigorous tests and decent documentation for new features without slowing down project work too much.
The beta release process is as follows:

1. Open a PR that has at least one commit prefixed with `fix:`, `feat:`, or `perf:` or that has a
   `BREAKING CHANGE:` footer. This way our automated versioning system can detect that your changes
   warrant a version bump.
2. In GitHub, open **Actions > Release packages > Run workflow**. Select the `main` branch,
   enter the open PR number, choose the package (e.g. `viz`), and click **Run workflow**.
   You need permission to run workflows in the repository. Only release trusted PRs: their code
   runs with publishing permissions.
3. An automated comment should be left on your PR. This will either indicate success and provide
   instructions for how to install your beta release or notify you of a workflow failure.

## Running applications (e.g. demo-app, my-work) with deployed libraries

To run all apps with the lastest version of all `libs` deployed to npm, set your aws credentials,
then run:

`bash toggle-hsi.sh --npm`

To revert to refer to local files (as we typically want when doing library development), run:

`bash toggle-hsi.sh --local`

The `toggle-hsi.sh` script toggles all internal `@mathstack` libraries back and forth from pointing
at `dist` (locally compiled files) to pointing at `node_modules/@mathstack`. It does this by
updating the root level `package.json` and `tsconfig.json`, then resetting the `nx` daemon to clear
workspace dependency caches.

## Adding dependencies to the library

If you are going to add dependencies to the library (an external package such as D3), you should
manually add the package and appropriate version to `libs/viz/package.json` as a **peer
dependency**.

**Do not install via the command line with npm install** as that will build node_modules inside viz
components which will cause version conflicts.

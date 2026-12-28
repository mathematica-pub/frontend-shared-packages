# Developer guide: Running and accessing the application

## Requirements

This project has the following requirements for the developer's/virtual machine:

- `node` version 18 or higher
- `npm` for package management on a developer's machine

## Setup

To install necessary dependencies and automatic commit linting for development, run
`npm run setup-repo`.

## Installing Spec Kit skills

Copilot Spec Kit skills are installed locally and are not version controlled. Install
[uv](https://docs.astral.sh/uv/) and run `npm run setup:speckit` from the repository root to install
the pinned Spec Kit version and restore the skills. If you have locally modified managed files,
Spec Kit will report them rather than overwriting them.

## Beta-releases

Frontend shared packages support beta-releases so that we can test library code on real projects
before officially making a feature stable and merging to main. This lets us make sure we can have
rigorous tests and decent documentation for new features without slowing down project work too much.
The beta release process is as follows:

1. In GitHub, open **Actions > Release packages > Run workflow**. Select `main` for the
   workflow, enter the open PR number, and choose the package (e.g. `viz`). The PR branch
   must be in this repository.
2. Click **Run workflow**. You need repository write access. Only release trusted branches:
   their code runs with publishing permissions.
3. Check the workflow run for the result and installation command. An automated comment will
   also be left on the PR.

Slack notifications are sent only when a stable package is published, not for beta releases or
publish runs that skip existing versions.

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

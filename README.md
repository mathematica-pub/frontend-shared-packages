# Frontend Shared Packages

[![Testing, Linting, and Building](https://github.com/mathematica-pub/frontend-shared-packages/actions/workflows/unit-testing-linting.yml/badge.svg)](https://github.com/mathematica-pub/frontend-shared-packages/actions/workflows/unit-testing-linting.yml)

This is an [Nx](https://nx.dev) workspace that houses HSI's Angular libraries and associated
applications.

| Project         | Description                                                                                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------- |
| `libs/app-kit`  | [`@mathstack/app-kit`](https://www.npmjs.com/package/@mathstack/app-kit) - shared Angular app utilities         |
| `libs/ui`       | [`@mathstack/ui`](https://www.npmjs.com/package/@mathstack/ui) - shared Angular UI components                   |
| `libs/viz`      | [`@mathstack/viz`](https://www.npmjs.com/package/@mathstack/viz) - composable D3-based visualization components |
| `apps/demo-app` | Documentation site, deployed to GitHub Pages                                                                    |
| `apps/my-work`  | Local sandbox app for library development                                                                       |

These libraries are currently in maintenance mode, and the package maintainers are not actively
adding new features. The libraries will continue to be updated so that they can be used with the
latest version of Angular. If you would like to make a change, please see the
[contribution guidelines](#contributing).

### Viz

`@mathstack/viz` is a library of Angular components built on top of D3 that can be composed by a
user to create custom visualizations.

Viz takes care of common data viz functionality under the hood, such as setting scales, creating
axes, and responsively scaling svgs. At the same time it allows the user to fully customize the
system of visual marks used to represent data.

## How to use libraries

Libraries are published to the public npm registry.

1.  `npm i @mathstack/viz`, `npm i @mathstack/ui`, or `npm i @mathstack/app-kit`
2.  Once the package is installed, you can use it like any normal third party package

See each library's README (`libs/*/README.md`) and the demo app for usage documentation. Release
notes are in [CHANGELOG.md](CHANGELOG.md).

## Local development

Requires Node 22+ (Node 24 recommended; CI uses 24) and npm. The workspace uses Angular 22 and
Nx 24.

```
npm run setup-repo         # install dependencies and commit hooks
npm run start:demo-app     # serve the demo app (also start:my-work)
npm run build:viz          # build a library (also build:ui, build:app-kit, build:demo-app)
npm run test:viz           # Vitest unit tests in watch mode (also test:ui, test:app-kit)
npm run lint:viz           # lint a project (also lint:ui, lint:app-kit, lint:demo-app, lint:my-work)
npm run cypress:component:viz  # Cypress component tests (also cypress:component:ui)
```

The demo app is deployed to GitHub Pages on merges to `main`
([deploy-demo-page.yml](.github/workflows/deploy-demo-page.yml)).

Further developer documentation:

- [Developer environment and beta releases](docs/dev-environment.md)
- [Coding standards](docs/coding-standards.md)
- [Versioning](docs/VERSIONING.md)
- [Demo app](docs/demo-app.md)
- [Library architecture](docs/library-architecture/libraries.md)

## Feedback, Bugs, and Issues

Please submit any feedback, bugs, or issues to the repository's issue tracker. This keeps everything
in one location, rather than having Jira tickets scattered across different projects. You're welcome
to create jira tickets in external projects to track as well, but there should be a Github Issue to
track any work that needs to be done in this repository.

See the [Contributing](#contributing) section for more information.

## Maintainers

Maintainers of this package can help integrate this shared package into a project, triage bugs, and
review pull requests. To become a maintainer, you need to have contributed at least five pull
requests to the shared package and demonstrate an overall understanding of the architecture used.
(We want more maintainers!)

Maintainers are jointly responsible for reviewing issue requests and PRs in a timely manner.

Our current maintainers are:

- Claire McShane
- Tom Coile

## Contributing

We appreciate community contributions to frontend-shared-packages. Here are some ways you can
contribute.

If you would like a new feature added, feel free to fork the repository and make a pull request,
then tag a maintainer. You are also welcome to fork this repository to use as you wish.

### Creating an issue

Anyone who has access to the repo may
[open an issue](https://github.com/mathematica-pub/frontend-shared-packages/issues) to track a bug,
request documentation, or suggest a feature.

If you are internal to Mathematica, after creating a GitHub issue, drop a link to it in our
[Slack channel](https://astwebcloud.slack.com/archives/C06865ECFFE).

If you don't have access to the internal Slack, please tag a [Maintainer](#maintainers).

### Issue approval

After any issue is created, it will receive the label "awaiting approval."

Before development work begins, three people aside from the person who opened the issue need to
leave a comment on the issue granting approval. Two of these people need to be maintainers.

Potential approvers should ask clarifying questions in the issue comments if necessary before
approving. Approving entails agreement that the feature, as detailed in the issue, is a good fit for
the package.

### Code design

During the approval process, any approver/maintainer can tag the issue with the label "needs code
design document".

This entails scoping out what code will be changed, and how. Code design documentation should
describe any functions' or configs' input/output changes, planned testing, etc. If necessary, a
draft PR can be opened to describe changes; otherwise, GitHub comments on the issue will suffice.

All approvers of the issue must sign off on the code design document before the issue moves to
development.

### Development

Any issue that is marked as "ready for development" can be self-assigned by any person with write
access or a maintainer. If you do not have write access to the repository, you may comment on the
issue and tag a Maintainer, who may assign you the issue. Once assigned, we want ongoing development
progress to be made in the form of commits pushed to a draft PR or comments written to the issue or
draft PR. If you don't have time to make weekly progress on an issue, we ask that you push all your
progress to the repo (in the form of a draft PR or issue comments) and unassign yourself from the
issue. (Unassignment will be automated eventually.)

You are welcome to work on an issue and make a PR even if you have not yet been assigned the issue!

### Making a PR

1. Fork the
   [frontend-shared-packages repo](https://github.com/mathematica-pub/frontend-shared-packages/)
2. Ensure you have read the README.md of the package you are updating and the
   [coding standards](docs/coding-standards.md)
3. In your forked repository, make your changes in a new git branch:

```
git checkout -b my-fix-branch main
```

4. Make code updates, updating or writing new tests as necessary
5. Manually test that your updates solve the issue. Ensure the code builds and passes linting and
   testing.
6. Commit using [conventional commits](docs/coding-standards.md#semantic-releases).
7. Make a pull request to `mathematica-pub/frontend-shared-packages:main`.

### Code review

Once you are ready for review, change your draft PR to a normal PR, and ask for reviews in the
[hsi-viz Slack channel](https://astwebcloud.slack.com/archives/C06865ECFFE). If you do not have
Slack access, please tag a maintainer.

Two people (at least one maintainer) need to review the PR for it to be merged.

## Development Best Practices

See [docs/coding-standards.md](docs/coding-standards.md).

# Luxe

Rules specific to this repository. They win over `jahia.md` and `CLAUDE.md`.
`npx @jahia/agentic@latest claude` overwrites those two files and never touches this one, so add Luxe rules here.

## Layout

This repository is a Yarn monorepo. Where the harness says "the module is a standalone project", read this instead:

- `packages/template-set`: the Jahia module `luxe-jahia-demo`. The `src/` paths of the harness are in this package.
- `packages/design-system`: React components with no Jahia code. The template set uses them.
- `packages/prepackaged-site`: the content of the demo site, site key `luxe`. A content change ships only when it is in this package.

## Commands

Run them from the root of the repository.

- Install: `yarn install`
- Build: `yarn build`
- Deploy: `yarn build && yarn workspace luxe-jahia-demo deploy`
- Unit tests: `yarn workspace luxe-jahia-demo test`
- Lint: `yarn lint`
- Template set and packaged site artifacts: `mvn package`

## Forms

Build every form that a visitor submits with [Formidable](https://github.com/Jahia/formidable). Do not write a new form in React.
Example: "Request a viewing" is a Formidable form, and the property search is not, because it only filters a list.

## Changelog

Add a changelog entry to every PR, before opening it:

- Create `.chachalog/<random>.md` with the frontmatter `luxe-jahia-demo: patch`. Use `minor` for a new feature and `major` for a breaking change.
- Add a blank line, then a one-line summary for users that ends with the PR reference. Example: `Added pagination to the "Buy" page. (#409)`.
- Put optional details below the summary.

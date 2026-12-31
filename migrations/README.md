# Migrating an existing Luxe site

[`migrate-luxe-content.groovy`](migrate-luxe-content.groovy) moves the content of a site to the current content types.

## What breaks

### From 1.1.0 or earlier

Jahia accepts the new version, and no content type or field is removed.

| What changes                                                                | What to do                                                                   |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Luxe does not start without Formidable and Jahia 8.2.2.0                    | Install `formidable-engine` and `formidable-elements`, 0.6.0 or later, first |
| Agents and agencies have no contact button until the home page holds a form | Add a form in Page Builder, or run the script with `ADD_CONTACT_FORM = true` |
| Editors can no longer add a `luxe:contactForm`. Existing ones still work    | Nothing                                                                      |

### From a version built between 1.1.0 and this one

Jahia refuses the new version, because it removes fields, such as `area` of `luxe:realtor`. Install it with `ignoreChecks: true`, then run the script.

| Before                                 | After                                                                                                     |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `luxe:areaCard`                        | `jnt:imageReferenceLink` with the view `card`. It opens a new page that lists the homes of a new category |
| `luxe:recentSales`                     | `luxe:jcrQuery` with `status = sold`                                                                      |
| `luxe:banner`                          | `luxe:header` with the view `banner`                                                                      |
| `luxe:clientStory` in a page           | `luxe:clientStory` in `contents/client-stories`, listed by a `luxe:jcrQuery`                              |
| `heading` of `luxe:section`            | The title of the section, with `showTitle`                                                                |
| `area` of `luxe:realtor`               | `territory`                                                                                               |
| Special characters in a section anchor | Replaced. The log names each one, because links to it must change                                         |

The blocks of the first four rows are missing from the pages between the installation and the end of the script.

The links to the search page with `?state=…` no longer filter the results.

## Run it

1. Back up the Jahia environment.
2. Install the new version. From a version built after 1.1.0:

   ```yaml
   - installOrUpgradeBundle: "luxe-jahia-demo.tgz"
     autoStart: true
     uninstallPreviousVersion: true
     ignoreChecks: true
   ```

3. Run the script as it is. It saves nothing, and logs what it would change.

   ```bash
   printf -- "- executeScript: 'migrate-luxe-content.groovy'\n" > migrate.yaml
   curl -u root:<password> -F "script=@migrate.yaml;type=text/yaml" \
     -F "file=@migrate-luxe-content.groovy" <jahia>/modules/api/provisioning
   ```

4. Read the lines that contain `migrate-luxe-content` in the log of Jahia.
5. Set `DRY_RUN = false` in the script, and run it again.
6. Publish by hand what the log names as `publish it by hand`.

The answer is `[".installed"]` when the script succeeds, and `[".failed"]` when it fails. A failure before the publication leaves the content as it was.

## Settings

| Setting            | Default | Effect                                                                                 |
| ------------------ | ------- | -------------------------------------------------------------------------------------- |
| `DRY_RUN`          | `true`  | Log the changes without saving them                                                    |
| `SITES`            | `[]`    | The site keys to migrate. Empty means every site that uses Luxe                        |
| `PUBLISH`          | `true`  | Publish the changes, except where an editor has unpublished changes                    |
| `ADD_CONTACT_FORM` | `false` | Add a Formidable contact form, in English and French, that saves the requests in Jahia |

The new categories are in `/sites/systemsite/categories/market`, which all sites share.

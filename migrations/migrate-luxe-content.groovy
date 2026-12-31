/*
 * Moves the content of older Luxe sites to the current content types. See README.md in this folder.
 *
 * Run it after the new version of the module is installed: first with DRY_RUN = true, and read the
 * log, then with DRY_RUN = false. It can run again: a second run finds nothing to do.
 */
import javax.jcr.Node
import javax.jcr.PropertyType
import javax.jcr.query.Query
import org.apache.commons.lang.LocaleUtils
import org.jahia.services.content.JCRCallback
import org.jahia.services.content.JCRContentUtils
import org.jahia.services.content.JCRNodeWrapper
import org.jahia.services.content.JCRPublicationService
import org.jahia.services.content.JCRSessionWrapper
import org.jahia.services.content.JCRTemplate
import org.jahia.services.content.PublicationInfo
import org.jahia.services.usermanager.JahiaUserManagerService
import org.jahia.services.content.nodetypes.NodeTypeRegistry
import org.slf4j.LoggerFactory

/** true: only log what would change. */
final boolean DRY_RUN = true
/** Site keys to migrate. Empty: every site. */
final List<String> SITES = []
/** true: publish what the script changed, where nothing else was waiting for publication. */
final boolean PUBLISH = true
/** true: add a Formidable contact form to the sites that have none, so that agents get their contact button back. */
final boolean ADD_CONTACT_FORM = false

final def logger = LoggerFactory.getLogger("migrate-luxe-content")
final def root = JahiaUserManagerService.getInstance().lookupRootUser().getJahiaUser()
final def publication = JCRPublicationService.getInstance()
final String CATEGORIES = "/sites/systemsite/categories"
final Map<String, Integer> counts = new TreeMap<String, Integer>()
final Closure count = { String what -> counts[what] = (counts[what] ?: 0) + 1 }

final Closure inBothWorkspaces = { Closure work ->
    JCRTemplate.getInstance().doExecuteWithSystemSessionAsUser(root, "default", null, { JCRSessionWrapper edit ->
        JCRTemplate.getInstance().doExecuteWithSystemSessionAsUser(root, "live", null, { JCRSessionWrapper live ->
            work(edit, live)
            return null
        } as JCRCallback)
        return null
    } as JCRCallback)
}

inBothWorkspaces { JCRSessionWrapper session, JCRSessionWrapper live ->
    final Closure find = { String type, String path ->
        try {
            session.getWorkspace().getQueryManager()
                    .createQuery("SELECT * FROM [" + type + "] WHERE ISDESCENDANTNODE('" + path + "')", Query.JCR_SQL2)
                    .execute().getNodes().collect { it }
        } catch (javax.jcr.RepositoryException ignored) {
            [] // The type was never installed here
        }
    }
    // Jahia hides the properties that the new definitions no longer have: read the node of the repository itself
    final Closure raw = { JCRNodeWrapper node -> node.getRealNode() as Node }
    final Closure translations = { JCRNodeWrapper node -> raw(node).getNodes("j:translation_*").collect { it } }
    final Closure isSystem = { String name -> name.startsWith("jcr:") && name != "jcr:title" && name != "jcr:description" ||
            name ==~ /j:(published|lastPublished|lastPublishedBy|originWS|nodename|fullpath|lockTypes|locktoken|workInProgress.*)/ }
    final Closure slug = { String text -> java.text.Normalizer.normalize(text, java.text.Normalizer.Form.NFD)
            .replaceAll(/\p{M}/, "").toLowerCase().replace(" and ", " ").replaceAll(/[^a-z0-9]+/, "-").replaceAll(/^-|-$/, "") }
    final Closure reference = { String uuid -> session.getValueFactory().createValue(uuid, PropertyType.WEAKREFERENCE) }
    // The text of a property per language
    final Closure texts = { JCRNodeWrapper node, String property ->
        translations(node).findAll { it.hasProperty(property) }
                .collectEntries { [(it.getProperty("jcr:language").getString()): it.getProperty(property).getString()] }
    }
    final Closure setTexts = { JCRNodeWrapper node, String property, Map<String, String> values ->
        values.each { language, value -> node.getOrCreateI18N(LocaleUtils.toLocale(language)).setProperty(property, value) }
    }

    // What to publish at the end, and whether something else was already waiting for publication there
    final Map<String, Boolean> toPublish = new LinkedHashMap<String, Boolean>()
    final Set<String> changedHomes = new HashSet<String>()
    final Closure languagesOf = { JCRNodeWrapper node -> new HashSet<String>(node.getResolveSite().getLanguages()) }
    final Closure infos = { String uuid, Set<String> languages, boolean deep ->
        publication.getPublicationInfo(uuid, languages, false, true, deep, session, live)
    }
    // Call it before the node changes
    final Closure willPublish = { JCRNodeWrapper node, boolean deep ->
        if (DRY_RUN || toPublish.containsKey(node.getIdentifier())) {
            return
        }
        final Set<String> languages = languagesOf(node)
        final Set<Integer> status = languages.collectMany { language ->
            infos(node.getIdentifier(), languages, deep).collectMany { it.getTreeStatus(language) } } as Set
        toPublish[node.getIdentifier()] = status.every { it == PublicationInfo.PUBLISHED }
    }
    final Closure publishNew = { JCRNodeWrapper node -> toPublish[node.getIdentifier()] = true }

    /** Puts a node of another type in the place of a node, with the same name, properties and mixins. */
    final Closure replaceNode = { JCRNodeWrapper old, String type, Map<String, String> renamed, List<String> dropped ->
        final JCRNodeWrapper parent = old.getParent()
        final String name = old.getName()
        final List<String> siblings = parent.getNodes().collect { it.getName() }
        final String next = siblings.drop(siblings.indexOf(name) + 1).find { !it.startsWith("j:translation") }
        final Closure read = { Node node -> node.getProperties().findAll { !isSystem(it.getName()) && !dropped.contains(it.getName()) }
                .collect { [renamed[it.getName()] ?: it.getName(), it.isMultiple() ? it.getValues() : it.getValue()] } }
        final def own = read(raw(old))
        final def translated = translations(old).collectEntries { [(it.getProperty("jcr:language").getString()): read(it)] }
        final List<String> mixins = raw(old).getMixinNodeTypes().collect { it.getName() }
        old.remove()
        final JCRNodeWrapper node = parent.addNode(name, type)
        mixins.each { node.addMixin(it) }
        own.each { node.setProperty(it[0], it[1]) }
        translated.each { language, properties ->
            final Node translation = node.getOrCreateI18N(LocaleUtils.toLocale(language))
            properties.each { translation.setProperty(it[0], it[1]) }
        }
        if (next != null) {
            parent.orderBefore(name, next)
        }
        return node
    }
    final Closure setView = { JCRNodeWrapper node, String view ->
        node.addMixin("jmix:renderable")
        node.setProperty("j:view", view)
    }
    /** The block of the page that is published with a node: its section, or else its parent. */
    final Closure block = { JCRNodeWrapper node ->
        JCRNodeWrapper section = node.getParent()
        while (!section.isNodeType("luxe:section") && !section.isNodeType("jnt:page")) {
            section = section.getParent()
        }
        return section.isNodeType("luxe:section") ? section : node.getParent()
    }
    final Closure child = { JCRNodeWrapper parent, String name, String type, Map<String, String> titles ->
        if (parent.hasNode(name)) {
            return parent.getNode(name)
        }
        final JCRNodeWrapper node = parent.addNode(name, type)
        setTexts(node, "jcr:title", titles)
        return node
    }

    final List<JCRNodeWrapper> sites = session.getNode("/sites").getNodes()
            .findAll { it.isNodeType("jnt:virtualsite") && (SITES.isEmpty() || SITES.contains(it.getName())) }
    sites.each { site ->
        final String path = site.getPath()
        if (!site.getInstalledModules().contains("luxe-jahia-demo")) {
            return
        }

        // 1. The "area" of an agent is now their "territory"
        find("luxe:realtor", path).each { agent ->
            final List<Node> old = translations(agent).findAll { it.hasProperty("area") }
            if (old.isEmpty()) {
                return
            }
            logger.info("{}: area -> territory", agent.getPath())
            count("agents")
            if (!DRY_RUN) {
                willPublish(agent, false)
                old.each {
                    if (!it.hasProperty("territory")) {
                        it.setProperty("territory", it.getProperty("area").getString())
                    }
                    it.getProperty("area").remove()
                }
            }
        }

        // 2. The second heading of a section is now its title, shown with a checkbox. An anchor takes no special character.
        find("luxe:section", path).each { section ->
            final Map<String, String> headings = texts(section, "heading").findAll { it.value?.trim() }
            final boolean hasHeading = translations(section).any { it.hasProperty("heading") }
            final String anchor = raw(section).hasProperty("anchor") ? raw(section).getProperty("anchor").getString() : null
            final boolean badAnchor = anchor != null && !(anchor ==~ /[A-Za-z][A-Za-z0-9_-]*/)
            if (!hasHeading && !badAnchor) {
                return
            }
            final String newAnchor = badAnchor ? slug(anchor).replaceAll(/^[^a-z]+/, "") : anchor
            if (hasHeading) {
                logger.info("{}: heading {} -> title", section.getPath(), headings)
                count("sections")
            }
            if (badAnchor) {
                logger.warn("{}: anchor '{}' -> '{}', change the links to it", section.getPath(), anchor, newAnchor)
                count("anchors")
            }
            if (!DRY_RUN) {
                willPublish(section, true)
                translations(section).findAll { it.hasProperty("heading") }.each { it.getProperty("heading").remove() }
                if (badAnchor) {
                    raw(section).getProperty("anchor").remove()
                    if (newAnchor) {
                        section.setProperty("anchor", newAnchor)
                    }
                }
                if (!headings.isEmpty()) {
                    setTexts(section, "jcr:title", headings)
                    section.setProperty("showTitle", true)
                }
            }
        }

        // 3. An area card is now an image link of Jahia. It opens a page that lists the homes of a category.
        find("luxe:areaCard", path).each { card ->
            final Map<String, String> titles = texts(card, "title")
            final String title = titles["en"] ?: titles[site.getDefaultLanguage()] ?: titles.values().find { it } ?: card.getName()
            final String name = slug(title) ?: card.getName()
            final Set<String> states = raw(card).hasProperty("states") ? raw(card).getProperty("states").getValues().collect { it.getString() } as Set : [] as Set
            final List<JCRNodeWrapper> homes = find("luxe:estate", path)
                    .findAll { it.hasProperty("state") && states.contains(it.getProperty("state").getString()) }
            logger.info("{}: card '{}' -> image link to {}/landing-pages/{}, category {}/market/{} on {} homes",
                    card.getPath(), title, path, name, CATEGORIES, name, homes.size())
            count("cards")
            if (DRY_RUN) {
                return
            }

            final JCRNodeWrapper section = block(card)
            willPublish(section, true)
            final JCRNodeWrapper market = child(session.getNode(CATEGORIES), "market", "jnt:category", [en: "Market"])
            final boolean newCategory = !market.hasNode(name)
            final JCRNodeWrapper category = child(market, name, "jnt:category", titles)
            // Some queries sort homes by last publication: publish all of them again, in the same order
            find("luxe:estate", path).findAll { live.nodeExists(it.getPath()) }
                    .sort { it.hasProperty("j:lastPublished") ? it.getProperty("j:lastPublished").getDate().getTimeInMillis() : 0L }
                    .each { willPublish(it, false) }
            homes.each { home ->
                final def current = home.hasProperty("j:defaultCategory") ? home.getProperty("j:defaultCategory").getValues() as List : []
                if (current.any { it.getString() == category.getIdentifier() }) {
                    return
                }
                willPublish(home, false)
                changedHomes.add(home.getIdentifier())
                home.addMixin("jmix:categorized")
                home.setProperty("j:defaultCategory", (current.collect { it.getString() } + category.getIdentifier()) as String[], PropertyType.WEAKREFERENCE)
            }
            final JCRNodeWrapper folder = child(site, "landing-pages", "jnt:navMenuText", [en: "Landing Pages"])
            final boolean newPage = !folder.hasNode(name)
            final JCRNodeWrapper page = child(folder, name, "jnt:page", titles)
            if (newPage) {
                page.setProperty("j:templateName", "free")
                final JCRNodeWrapper main = page.addNode("main", "jnt:contentList")
                main.addMixin("jmix:isAreaList")
                final JCRNodeWrapper header = main.addNode("page-header", "luxe:header")
                setTexts(header, "title", titles)
                setView(header, "textUp")
                if (raw(card).hasProperty("image")) {
                    header.setProperty("image", raw(card).getProperty("image").getValue())
                }
                final JCRNodeWrapper forSale = child(main, "for-sale", "luxe:section", titles)
                final JCRNodeWrapper query = forSale.addNode("homes", "luxe:jcrQuery")
                query.setProperty("type", "luxe:estate")
                query.setProperty("status", "forSale")
                query.setProperty("sortDirection", "desc")
                query.setProperty("filter", [category.getIdentifier()] as String[], PropertyType.WEAKREFERENCE)
                if (site.hasNode("contents/agencies")) {
                    query.setProperty("startNode", site.getNode("contents/agencies"))
                }
            }
            final String image = raw(card).hasProperty("image") ? raw(card).getProperty("image").getString() : null
            final JCRNodeWrapper link = replaceNode(card, "jnt:imageReferenceLink", [title: "jcr:title"], ["image", "states", "resultsPage"])
            setView(link, "card")
            link.setProperty("j:linkType", "internal")
            link.addMixin("jmix:internalLink")
            titles.keySet().each { language ->
                final Node translation = link.getOrCreateI18N(LocaleUtils.toLocale(language))
                translation.setProperty("j:linknode", reference(page.getIdentifier()))
                if (image != null) {
                    translation.setProperty("j:node", reference(image))
                }
            }
            // Before the card, so that its link works at once
            final boolean publishSection = toPublish.remove(section.getIdentifier())
            if (newCategory) {
                publishNew(category)
            }
            if (newPage && publishSection) {
                publishNew(folder)
            }
            toPublish[section.getIdentifier()] = publishSection
        }

        // 4. The recent sales are now a content query of sold homes
        find("luxe:recentSales", path).each { sales ->
            logger.info("{}: recent sales -> content query of sold homes", sales.getPath())
            count("recent sales")
            if (!DRY_RUN) {
                willPublish(block(sales), true)
                final JCRNodeWrapper query = replaceNode(sales, "luxe:jcrQuery", [:], [])
                query.setProperty("type", "luxe:estate")
                query.setProperty("status", "sold")
                query.setProperty("sortDirection", "desc")
                if (site.hasNode("contents/agencies")) {
                    query.setProperty("startNode", site.getNode("contents/agencies"))
                }
            }
        }

        // 5. The banner is now a view of the page header
        find("luxe:banner", path).each { banner ->
            logger.info("{}: banner -> page header with the view 'banner'", banner.getPath())
            count("banners")
            if (!DRY_RUN) {
                willPublish(block(banner), true)
                setView(replaceNode(banner, "luxe:header", [text: "subtitle"], []), "banner")
            }
        }

        // 6. The client stories are now in a content folder, and a content query lists them
        final String stories = path + "/contents/client-stories"
        find("luxe:clientStory", path).findAll { !it.getPath().startsWith(path + "/contents/") }
                .groupBy { story ->
                    final JCRNodeWrapper list = story.getParent()
                    final boolean inColumns = list.getParent().isNodeType("luxe:cols") && list.getParent().getNodes()
                            .findAll { it.isNodeType("jnt:contentList") }
                            .every { column -> column.getNodes().findAll { !it.isNodeType("jnt:translation") }.every { it.isNodeType("luxe:clientStory") } }
                    inColumns ? list.getParent().getPath() : list.getPath()
                }.each { place, group ->
            logger.info("{}: {} client stories -> {}, listed by a content query", place, group.size(), stories)
            count("groups of client stories")
            if (DRY_RUN) {
                return
            }
            final JCRNodeWrapper old = session.getNode(place)
            final boolean columns = old.isNodeType("luxe:cols")
            final JCRNodeWrapper section = old.isNodeType("luxe:section") ? old : block(old)
            willPublish(section, true)
            final JCRNodeWrapper contents = child(site, "contents", "jnt:contentFolder", [:])
            final JCRNodeWrapper folder = child(contents, "client-stories", "jnt:contentFolder", [en: "Client stories", fr: "T\u00e9moignages"])
            final List<String> siblings = (columns ? old.getParent() : old).getNodes().collect { it.getName() }
            final String next = siblings.drop(siblings.indexOf(columns ? old.getName() : group[0].getName()) + 1)
                    .find { name -> !name.startsWith("j:translation") && !(!columns && group.any { it.getName() == name }) }
            group.each { story ->
                String name = story.getName()
                for (int i = 1; folder.hasNode(name); i++) {
                    name = story.getName() + "-" + i
                }
                session.move(story.getPath(), folder.getPath() + "/" + name)
            }
            final JCRNodeWrapper parent = columns ? old.getParent() : old
            if (columns) {
                old.remove()
            }
            String name = "stories"
            for (int i = 1; parent.hasNode(name); i++) {
                name = "stories-" + i
            }
            final JCRNodeWrapper query = parent.addNode(name, "luxe:jcrQuery")
            query.setProperty("type", "luxe:clientStory")
            query.setProperty("sortDirection", "asc")
            query.setProperty("maxItems", group.size() as long)
            query.setProperty("startNode", folder)
            if (next != null) {
                parent.orderBefore(name, next)
            }
            final boolean publishSection = toPublish.remove(section.getIdentifier())
            if (publishSection) {
                publishNew(folder)
            }
            toPublish[section.getIdentifier()] = publishSection
        }

        // 7. The contact button of agents and agencies shows once the home page holds a form
        final JCRNodeWrapper home = site.getHome()
        if (home != null && !(home.hasNode("contactForm") && home.getNode("contactForm").getNodes().any { !it.isNodeType("jnt:translation") })) {
            if (!ADD_CONTACT_FORM) {
                logger.warn("{}: no contact form, so agents and agencies have no contact button. Add a form in Page Builder, or set ADD_CONTACT_FORM = true", path)
                count("sites without a contact form")
            } else {
                // Recent versions of Formidable keep the forms in a folder of their own
                final boolean ownFolder = NodeTypeRegistry.getInstance().hasNodeType("fmdb:formsFolder")
                logger.info("{}: new contact form in {}", path, path + (ownFolder ? "/formidable/forms" : "/contents/forms"))
                count("contact forms")
                if (!DRY_RUN) {
                    final boolean isLive = live.nodeExists(home.getPath())
                    final Map<String, String> formsTitle = [en: "Forms", fr: "Formulaires"]
                    final JCRNodeWrapper forms = ownFolder ?
                            child(child(site, "formidable", "fmdb:formidableFolder", [en: "Formidable", fr: "Formidable"]), "forms", "fmdb:formsFolder", formsTitle) :
                            child(child(site, "contents", "jnt:contentFolder", [:]), "forms", "jnt:contentFolder", formsTitle)
                    final JCRNodeWrapper form = child(forms, JCRContentUtils.findAvailableNodeName(forms, "contact"), "fmdb:form", [en: "Contact", fr: "Contact"])
                    setTexts(form, "submitBtnLabel", [en: "Send my request", fr: "Envoyer ma demande"])
                    setTexts(form, "submissionMessage", [en: "<p>Thank you. We have received your request and will reply by email.</p>",
                                                         fr: "<p>Merci. Nous avons bien re\u00e7u votre demande et vous r\u00e9pondrons par e-mail.</p>"])
                    final JCRNodeWrapper fields = child(form, "fields", "fmdb:fieldList", [en: "Form fields", fr: "Champs du formulaire"])
                    [["firstName", "fmdb:inputText", "First name", "Pr\u00e9nom"], ["lastName", "fmdb:inputText", "Last name", "Nom"],
                     ["email", "fmdb:inputEmail", "Email", "E-mail"], ["message", "fmdb:textarea", "Your message", "Votre message"]].each {
                        child(fields, it[0], it[1], [en: it[2], fr: it[3]]).setProperty("required", true)
                    }
                    child(fields, "contactFor", "fmdb:inputHidden", [en: "Agent or agency", fr: "Agent ou agence"])
                    child(child(form, "actions", "fmdb:actionList", [en: "Form actions", fr: "Actions du formulaire"]),
                            "save", "fmdb:save2jcrAction", [en: "Save to JCR", fr: "Sauvegarde JCR"])
                    final JCRNodeWrapper area = child(home, "contactForm", "jnt:contentList", [:])
                    area.addNode("contact", "fmdb:formReference").setProperty("j:node", form)
                    if (isLive) {
                        // The highest new folder, or the form alone: the folder can hold forms that wait for publication
                        JCRNodeWrapper top = form
                        while (!live.nodeExists(top.getParent().getPath())) {
                            top = top.getParent()
                        }
                        publishNew(top)
                        publishNew(area)
                    }
                }
            }
        }
    }

    if (!DRY_RUN) {
        // One save for everything: an error above leaves the content as it was
        session.save()
        toPublish.each { uuid, clean ->
            final JCRNodeWrapper node = session.getNodeByIdentifier(uuid)
            final boolean isHome = node.isNodeType("luxe:estate")
            if (!PUBLISH || !clean) {
                if (isHome && !changedHomes.contains(uuid)) {
                    return
                }
                logger.warn("{}: publish it by hand{}", node.getPath(), PUBLISH ? ", it was not published or an editor has changes there" : "")
                count("left to publish")
                return
            }
            final Set<String> languages = node.getPath().startsWith("/sites/systemsite/") ? null : languagesOf(node)
            final List<PublicationInfo> tree = infos(uuid, languages, !isHome && !node.isNodeType("luxe:realtor"))
            // A home is published even when it did not change, to keep the order
            publication.publish(tree.collectMany { it.getAllUuids(false, isHome) }, "default", "live", false, null)
        }
    }
    logger.info("done{}: {}", DRY_RUN ? " (dry run, nothing saved)" : "", counts)
}

import { addNode, deleteNode, publishAndWaitJobEnding, setNodeProperty } from '@jahia/cypress'
import { GENERIC_SITE_KEY } from '../../support/constants'
import { addSimplePage } from '../../support/test-helpers'

const sitePath = `/sites/${GENERIC_SITE_KEY}`
const homePath = `${sitePath}/home`
const label = 'Value my property'

describe('Content - 26 Header button', () => {
	before('Publish the site', () => {
		cy.login()
		publishAndWaitJobEnding(sitePath, ['en'])
		cy.logout()
	})

	after('Remove the button', () => {
		cy.login()
		deleteNode(`${homePath}/nav`)
		publishAndWaitJobEnding(homePath, ['en'])
		cy.logout()
	})

	it('shows no button while editors have not set one', () => {
		cy.visit(`${homePath}.html`)
		cy.get('header a, nav a').should('have.length.greaterThan', 0)
		cy.contains('nav a', label).should('not.exist')
	})

	it('shows the label and opens the page that editors chose', () => {
		cy.login()
		addSimplePage(homePath, 'valuation', 'Valuation', 'en', 'centered').then((result) => {
			addNode({
				parentPathOrId: homePath,
				name: 'nav',
				primaryNodeType: 'luxe:navigationMenu',
				mixins: ['jmix:internalLink'],
				properties: [
					{ name: 'ctaType', value: 'internal' },
					{ name: 'ctaLabel', value: label, language: 'en' },
					{ name: 'j:linknode', value: result.data.jcr.addNode.uuid, type: 'WEAKREFERENCE', language: 'en' },
				],
			})
		})
		publishAndWaitJobEnding(homePath, ['en'])
		cy.logout()

		cy.visit(`${homePath}.html`)
		cy.contains('nav a', label).click()
		cy.location('pathname').should('include', '/home/valuation')
	})

	it('stays reachable on a phone, without opening the menu', () => {
		cy.viewport('iphone-x')
		cy.visit(`${homePath}.html`)
		cy.contains('nav a', label).should('be.visible')
		cy.get('nav button[aria-controls="navbarSupportedContent"]').should('be.visible')
	})

	it('keeps the menu on the other pages after a publication of the home page', () => {
		cy.visit(`${homePath}/valuation.html`)
		cy.contains('nav a', label).should('exist')

		cy.login()
		setNodeProperty(homePath, 'jcr:description', 'Changed after the first visit', 'en')
		publishAndWaitJobEnding(homePath, ['en'])
		cy.logout()

		cy.visit(`${homePath}/valuation.html`)
		cy.contains('nav a', label).should('exist')
	})
})

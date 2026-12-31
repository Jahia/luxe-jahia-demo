import { publishAndWaitJobEnding } from '@jahia/cypress'
import { GENERIC_SITE_KEY } from '../../support/constants'
import { createContentFolder, createRealtor, createSharedForm, getSubmittedValues } from '../../support/fixtures'

const sitePath = `/sites/${GENERIC_SITE_KEY}`
const agentsFolder = `${sitePath}/contents/contact-agents`
const CONTACT_BUTTON = 'make an appointment'

const openForm = () => {
	cy.clickUntilVisible(`button:contains("${CONTACT_BUTTON}")`, 'dialog[open]')
	return cy.get('dialog[open] form.fmdb-form').should('be.visible')
}

describe('Forms - 63 Agent contact form', () => {
	before('Create two agents', () => {
		cy.login()
		createContentFolder(`${sitePath}/contents`, 'contact-agents')
		createRealtor(agentsFolder, { name: 'ada', firstName: 'Ada', lastName: 'First' })
		createRealtor(agentsFolder, { name: 'bob', firstName: 'Bob', lastName: 'Second' })
		publishAndWaitJobEnding(sitePath, ['en'])
		cy.logout()
	})

	it('shows no contact button while the site has no contact form', () => {
		cy.visit(`${agentsFolder}/ada.html`)
		cy.get('h1').should('contain.text', 'Ada First')
		cy.contains('button', CONTACT_BUTTON).should('not.exist')
	})

	it('shows the form on every agent page once an editor adds it', () => {
		cy.login()
		createSharedForm(sitePath, 'contactForm')
		publishAndWaitJobEnding(sitePath, ['en'])
		cy.logout()

		// The cached agent page must follow, without a manual flush
		cy.visit(`${agentsFolder}/ada.html`)
		openForm()
		cy.visit(`${agentsFolder}/bob.html`)
		openForm()
	})

	it('saves which agent the request is for, with no console errors', () => {
		cy.intercept('POST', '**/form-submit*').as('submission')
		cy.visitAndCaptureConsole(`${agentsFolder}/bob.html`)
		openForm()
		cy.get('dialog[open] [name="contactFor"]').should('have.value', 'Bob Second')
		cy.get('dialog[open] [name="email"]').type('jane.doe@example.com')
		cy.get('dialog[open] button[type="submit"]').click()

		cy.wait('@submission').its('response.statusCode').should('equal', 200)
		cy.get('dialog[open] .fmdb-message-success').should('be.visible')
		cy.assertNoConsoleErrors()

		cy.login()
		getSubmittedValues(sitePath, 'contactFor').should('deep.equal', ['Bob Second'])
		cy.logout()
	})
})

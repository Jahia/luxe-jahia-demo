import { LUXE_PREPACKAGED_SITE, LUXE_SITE_KEY } from '../../../support/constants'
import { getSubmittedValues } from '../../../support/fixtures'
import { ensureLuxeSite } from '../../../support/test-helpers'

const sitePath = `/sites/${LUXE_SITE_KEY}`
const sellPage = `${sitePath}/home/sell.html`

describe('Smoke - 13 Property valuation', () => {
	before('Reuse the packaged site', () => {
		ensureLuxeSite(LUXE_SITE_KEY, LUXE_PREPACKAGED_SITE)
	})

	it('opens the Sell page from the header button', () => {
		cy.visit(`${sitePath}/home.html`)
		cy.contains('nav a', 'Value my property').click()
		cy.location('pathname').should('include', '/home/sell')
	})

	it('leads to the form from the top of the page and from "Connect with us"', () => {
		cy.visit(sellPage)
		cy.contains('section a', 'Value my property').click()
		cy.location('hash').should('equal', '#valuation')
		cy.get('#valuation form.fmdb-form').should('be.visible')
		cy.contains('a', 'Connect with us').should('have.attr', 'href', '#valuation')
	})

	it('asks about the property, then for the contact details, and saves the request', () => {
		cy.intercept('POST', '**/form-submit*').as('submission')
		cy.visit(sellPage)
		cy.get('#valuation').within(() => {
			cy.get('[name="email"]').should('not.be.visible')
			cy.get('[name="address"]').type('1 Test Street, Antibes')
			cy.get('[name="propertyType"]').select('house')
			cy.get('[name="surface"]').type('240')
			cy.contains('button', 'Next').click()

			cy.get('[name="fullName"]').type('Sam Seller')
			cy.get('[name="email"]').type('seller@example.com')
			cy.get('[name="phone"]').type('+33 6 39 98 00 00')
			cy.contains('button', 'Get my valuation').click()
			cy.wait('@submission').its('response.statusCode').should('equal', 200)
			cy.get('.fmdb-message-success').should('be.visible')
		})

		cy.login()
		getSubmittedValues(sitePath, 'propertyType').should('include', 'house')
		cy.logout()
	})

	it('is in French on the French page', () => {
		cy.visit(`/fr${sellPage}`)
		cy.get('#valuation').should('contain.text', 'Votre bien').and('contain.text', 'Type de bien')
		cy.get('#valuation [name="propertyType"]').should('contain.text', 'Maison')
	})
})

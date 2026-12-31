import { JContent } from '@jahia/jcontent-cypress/dist/page-object/jcontent'

const helper = 'aside[data-source]'

/**
 * Blocks that show content stored outside the page tell editors so, in Page Builder only.
 */
describe('Smoke - 20 Source helpers', () => {
	const inPageBuilder = (path: string, check: (body: Cypress.Chainable<JQuery<HTMLElement>>) => void) => {
		cy.login()
		JContent.visit('luxe', 'en', path).switchToPageBuilder()
		check(
			cy
				.get('iframe[data-sel-role="page-builder-frame-active"]', { timeout: 60000 })
				.its('0.contentDocument.body', { timeout: 60000 })
				.should((body) => expect(Cypress.$(body).find(helper).length).to.be.greaterThan(0))
				.then((body) => cy.wrap(Cypress.$(body))),
		)
	}

	it('names the query, the references and their folders on the homepage', () => {
		inPageBuilder('pages/home', (body) => {
			body.within(() => {
				cy.contains(`${helper}[data-source="query"]`, 'Up to 3 homes for sale, in the category Featured')
					.should('contain', 'Stored in: Content folders › agencies')
					.scrollIntoView()
				cy.contains(`${helper}[data-source="reference"]`, 'Property chosen in this header').should(
					'contain',
					'edited on the property, not on this page',
				)
				cy.contains(`${helper}[data-source="query"]`, 'Up to 3 sold homes, last sold first').should('exist')
				cy.contains(`${helper}[data-source="query"]`, 'Up to 3 client stories').should(
					'contain',
					'Client stories',
				)
			})
		})
		cy.screenshot('helpers-home', { capture: 'viewport' })
	})

	it('names the query of the search results', () => {
		inPageBuilder('pages/home/buy', (body) => {
			body.find(helper).should('have.length', 1).and('contain', 'match the search of the visitor')
		})
		cy.screenshot('helpers-buy', { capture: 'viewport' })
	})

	it('shows no helper in preview or in live', () => {
		cy.login()
		for (const url of ['/cms/render/default/en/sites/luxe/home.html', '/sites/luxe/home.html']) {
			cy.request(url).its('body').should('contain', '</main>').and('not.contain', 'data-source=')
		}
	})
})

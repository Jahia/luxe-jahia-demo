import { LUXE_SITE_KEY } from '../../../support/constants'

const home = `/sites/${LUXE_SITE_KEY}/home.html`

describe('Smoke - 19 Sections of the homepage', () => {
	const pages = [
		{
			language: 'English',
			url: home,
			headings: [
				'Where we know the streets',
				'Who picks up the phone',
				'Recently sold',
				'After the keys',
				'Selling?',
			],
			area: 'New York and Connecticut',
			sold: 'Sold in November 2026',
			valuation: 'What is my home worth?',
		},
		{
			language: 'French',
			url: `/fr${home}`,
			headings: [
				'Les rues que nous connaissons',
				'Qui décroche le téléphone',
				'Vendus récemment',
				'Une fois les clés remises',
				'Vous vendez ?',
			],
			area: 'New York et Connecticut',
			sold: 'Vendu en novembre 2026',
			valuation: 'Combien vaut mon bien ?',
		},
	]

	pages.forEach(({ language, url, headings, area, sold, valuation }) => {
		it(`shows every section and a way to value a home, in ${language}`, () => {
			cy.visit(url)
			headings.forEach((heading) => cy.contains('main h2', heading).should('exist'))
			cy.contains('main', sold).should('exist')
			cy.contains('main a', valuation).should('have.attr', 'href').and('include', '/home/sell')
		})

		it(`opens as many homes as an area announces, in ${language}`, () => {
			cy.visit(url)
			cy.contains('main a', area)
				.invoke('text')
				.then((text) => {
					const count = Number(/(\d+) (homes|biens)/.exec(text)?.[1])
					expect(count).to.be.greaterThan(1)
					cy.contains('main a', area).click()
					cy.url().should('include', 'state=New%20York')
					cy.get('main h3').should('have.length', count)
				})
		})
	})

	it('shows the agent next to the promise to keep the same one', () => {
		cy.visit(home)
		cy.contains('main section', 'You keep the same agent').within(() => {
			cy.contains('a', 'Theresa Webb').should('have.attr', 'href').and('include', 'theresa-webb')
			cy.get('a[href^="tel:"]').should('exist')
		})
	})

	it('keeps a sold home out of the search, and takes no viewing request for it', () => {
		cy.request(`/sites/${LUXE_SITE_KEY}/home/buy.html?country=US&limit=90`)
			.its('body')
			.should('not.include', 'House on the beach in Delray Beach')
		cy.visit(home)
		cy.contains('main a', 'House on the beach in Delray Beach').click()
		cy.contains('main', 'Sold in December 2026').should('exist')
		cy.contains('main button', 'Request a viewing').should('not.exist')
	})
})

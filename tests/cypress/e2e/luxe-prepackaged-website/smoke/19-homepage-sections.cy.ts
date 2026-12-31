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
			place: 'New York and Connecticut',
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
			place: 'New York et Connecticut',
			sold: 'Vendu en novembre 2026',
			valuation: 'Combien vaut mon bien ?',
		},
	]

	pages.forEach(({ language, url, headings, place, sold, valuation }) => {
		it(`shows every section and a way to value a home, in ${language}`, () => {
			cy.visit(url)
			headings.forEach((heading) => cy.contains('main h2', heading).should('exist'))
			cy.contains('main', sold).should('exist')
			cy.contains('main a', valuation).should('have.attr', 'href').and('include', '/home/sell')
		})

		it(`opens the homes for sale of a place, in ${language}`, () => {
			cy.visit(url)
			cy.contains('main a', place).click()
			cy.url().should('include', '/landing-pages/new-york-connecticut')
			cy.get('main h1').should('have.length', 1).and('contain', 'New York')
			cy.get('head meta[name="description"]').should('have.attr', 'content').and('not.be.empty')
			cy.contains('main h3', 'Tribeca').should('exist')
			cy.contains('main', 'Malibu').should('not.exist')
		})
	})

	it('lists the last sale first, and three clients', () => {
		cy.visit(home)
		cy.contains('main section', 'Recently sold')
			.find('h3')
			.then((titles) => [...titles].map((title) => title.textContent))
			.should('deep.equal', [
				'House on the beach in Delray Beach',
				'Ground-floor apartment with a garden, Uzès',
				'Pink house near the harbour, San Pedro',
			])
		cy.contains('main section', 'After the keys').find('blockquote').should('have.length', 3)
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

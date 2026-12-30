import { LUXE_SITE_KEY } from '../../../support/constants'

const posts = `/sites/${LUXE_SITE_KEY}/home/blog/main/blog-posts`

const articles = [
	{ name: 'riviera-prices', en: 'See homes on the Riviera', fr: 'Voir les biens sur la Riviera' },
	{
		name: 'connecticut-or-new-york',
		en: 'See homes in Connecticut and New York',
		fr: 'Voir les biens dans le Connecticut et à New York',
	},
	{ name: 'mykonos', en: 'See homes by the Mediterranean', fr: 'Voir les biens au bord de la Méditerranée' },
	{ name: 'new-york', en: 'See homes in New York', fr: 'Voir les biens à New York' },
	{ name: 'geneva', en: 'See homes near Geneva', fr: 'Voir les biens près de Genève' },
	{ name: 'paris', en: 'See homes in Paris', fr: 'Voir les biens à Paris' },
]

describe('Smoke - 17 Blog articles lead to homes for sale', () => {
	articles.forEach(({ name, en, fr }) => {
		it(`ends the article ${name} with homes, in English and in French`, () => {
			;[
				[`${posts}/${name}.html`, en],
				[`/fr${posts}/${name}.html`, fr],
			].forEach(([url, title]) => {
				cy.visit(url)
				cy.contains('h2', title)
					.closest('section')
					.find('a[href*="/contents/agencies/"]')
					.should('have.length.at.least', 2)
					.first()
					.invoke('attr', 'href')
					.then((href) => cy.request(href).its('status').should('eq', 200))
			})
		})
	})

	it('shows the newest market articles on the homepage', () => {
		cy.visit(`/sites/${LUXE_SITE_KEY}/home.html`)
		cy.get('a[href*="/blog-posts/riviera-prices"]').should('exist')
		cy.get('a[href*="/blog-posts/connecticut-or-new-york"]').should('exist')
	})
})

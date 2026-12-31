import { LUXE_SITE_KEY } from '../../../support/constants'

const home = `/sites/${LUXE_SITE_KEY}/home.html`

describe('Smoke - 14 Home for sale on the homepage', () => {
	const villas = [
		{ language: 'English', url: home, name: 'Villa in Santa Barbara' },
		{ language: 'French', url: `/fr${home}`, name: 'Villa à Santa Barbara' },
	]
	villas.forEach(({ language, url, name }) => {
		it(`names the property in the photo and opens its page, in ${language}`, () => {
			cy.visit(url)
			cy.get('main section img').first().should('have.attr', 'alt').and('include', name)
			cy.contains('main section a', name).click()
			cy.get('h1').should('contain.text', name)
			// The photo is one of the property's own
			cy.get('img[data-part="mainImage"]').should('have.attr', 'src').and('include', 'dominik-pajor')
		})
	})
})

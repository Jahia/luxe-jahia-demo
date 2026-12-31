import { LUXE_SITE_KEY } from '../../../support/constants'

const home = `/sites/${LUXE_SITE_KEY}/home`

// The words that packages/prepackaged-site/VOICE.md rules out
const BOASTS =
	/exceptional|unique|prestig|world-class|top-tier|unmatched|exception|incomparable|harvard|n°\s?1|\bdream|\brêve/i

describe('Smoke - 16 Voice of the homepage and the Sell page', () => {
	;[`${home}.html`, `${home}/sell.html`, `/fr${home}.html`, `/fr${home}/sell.html`].forEach((url) => {
		it(`says nothing that the voice guide rules out on ${url}`, () => {
			cy.visit(url)
			cy.get('main h1, main h2').each(($heading) => {
				expect($heading.text()).not.to.match(BOASTS)
			})
			cy.get('main')
				.invoke('text')
				.should('not.match', /harvard|millions/i)
		})
	})
})

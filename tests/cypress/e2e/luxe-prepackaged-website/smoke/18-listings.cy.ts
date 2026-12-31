import { LUXE_SITE_KEY } from '../../../support/constants'

interface Listing {
	path: string
	en: { value: string }
	fr: { value: string }
	enText: { value: string }
	frText: { value: string }
	images: { values: string[] }
	surface: { longValue: number }
}

const repeated = (values: string[]) => values.filter((value, index) => values.indexOf(value) !== index)

describe('Smoke - 18 Homes for sale of the packaged site', () => {
	let listings: Listing[]

	before('Read every home', () => {
		cy.request({
			method: 'POST',
			url: '/modules/graphql',
			headers: { Referer: String(Cypress.config('baseUrl')) },
			body: {
				query: `{ jcr(workspace: LIVE) { nodesByQuery(query: "SELECT * FROM [luxe:estate] WHERE ISDESCENDANTNODE('/sites/${LUXE_SITE_KEY}')") { nodes {
					path surface: property(name: "surface") { longValue } images: property(name: "images") { values }
					en: property(name: "title", language: "en") { value } fr: property(name: "title", language: "fr") { value }
					enText: property(name: "description", language: "en") { value } frText: property(name: "description", language: "fr") { value }
				} } } }`,
			},
		}).then(({ body }) => {
			listings = body.data.jcr.nodesByQuery.nodes
			expect(listings).to.have.length.greaterThan(100)
		})
	})

	it('has no feed reference and no "for sale" in a title', () => {
		listings.forEach(({ en, fr }) => {
			expect(`${en.value} ${fr.value}`).not.to.match(/\d{6,}|for sale|à vendre/i)
		})
	})

	it('gives every home its own title, description and cover photo', () => {
		;[
			listings.map(({ en }) => en.value),
			listings.map(({ fr }) => fr.value),
			listings.map(({ enText }) => enText.value),
			listings.map(({ frText }) => frText.value),
			listings.map(({ images }) => images.values[0]),
		].forEach((values) => expect(repeated(values)).to.deep.equal([]))
	})

	it('has a French text for every home', () => {
		listings.forEach(({ enText, frText }) => expect(frText.value).not.to.equal(enText.value))
	})

	it('has no home smaller than a room', () => {
		listings.forEach(({ path, surface }) => expect(surface.longValue, path).to.be.greaterThan(20))
	})
})

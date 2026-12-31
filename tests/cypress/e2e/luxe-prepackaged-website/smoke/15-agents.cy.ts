import { LUXE_SITE_KEY } from '../../../support/constants'

const agencies = `/sites/${LUXE_SITE_KEY}/contents/agencies`

describe('Smoke - 15 Agents of the packaged site', () => {
	it('gives every agent its own fictional phone and email, a territory and a specialty', () => {
		const phones: string[] = []
		const emails: string[] = []
		cy.request({
			method: 'POST',
			url: '/modules/graphql',
			headers: { Referer: String(Cypress.config('baseUrl')) },
			body: {
				query: `{ jcr(workspace: LIVE) { nodesByQuery(query: "SELECT * FROM [luxe:realtor] WHERE ISDESCENDANTNODE('/sites/${LUXE_SITE_KEY}')") { nodes {
					name phone: property(name: "phone") { value } email: property(name: "email") { value }
					territory: property(name: "territory", language: "fr") { value } specialty: property(name: "specialty", language: "en") { value }
				} } } }`,
			},
		}).then(({ body }) => {
			const agents = body.data.jcr.nodesByQuery.nodes
			expect(agents).to.have.length(8)
			agents.forEach((agent: Record<string, { value: string }>) => {
				// Ranges that no operator assigns: Arcep +33 6 39 98, and 555-01xx in the US
				expect(agent.phone.value).to.match(/^(\+33 6 39 98 \d\d \d\d|\+1 \d{3} 555 01\d\d)$/)
				// ".example" is a reserved domain (RFC 2606)
				expect(agent.email.value).to.match(/@luxe\.example$/)
				expect(agent.territory.value).not.to.equal('')
				expect(agent.specialty.value).not.to.equal('')
				phones.push(agent.phone.value)
				emails.push(agent.email.value)
			})
			expect(new Set(phones).size).to.equal(8)
			expect(new Set(emails).size).to.equal(8)
		})
	})

	it('shows the specialty on the agency page and on a property page', () => {
		cy.visit(`${agencies}/luxe-europe.html`)
		cy.contains('Family apartments and country estates').should('be.visible')
		cy.visit(`/fr${agencies}/luxe-europe/bien-immobilier.html`)
		cy.get('aside').should('contain.text', 'Robert Fox').and('contain.text', 'propriétés de campagne')
	})

	it('names one agency and one address on the page of an agent who has homes for sale', () => {
		cy.visit(`/sites/${LUXE_SITE_KEY}/contents/realtors/McKinney.html`)
		cy.contains('dd', 'Luxe - US East Coast')
			.invoke('text')
			.should((text) => expect(text.trim()).to.equal('Luxe - US East Coast'))
		cy.get('main').should('contain.text', '211 E 43rd St').and('not.contain.text', 'Fifth Avenue, Manhattan')
		// Theresa Webb sells this one
		cy.contains('Stud farm with a pool in Keswick').should('not.exist')
	})
})

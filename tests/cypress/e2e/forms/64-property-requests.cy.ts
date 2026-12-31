import gql from 'graphql-tag'
import { publishAndWaitJobEnding } from '@jahia/cypress'
import { GENERIC_SITE_KEY } from '../../support/constants'
import {
	createAgency,
	createContentFolder,
	createEstate,
	createRealtor,
	createSharedForm,
	getSubmittedValues,
	uploadImage,
} from '../../support/fixtures'

const sitePath = `/sites/${GENERIC_SITE_KEY}`
const folder = `${sitePath}/contents/property-requests`
const withAgent = `${folder}/staffed/villa`
const withoutAgent = `${folder}/unstaffed/loft`

const openForm = (button: string) => {
	cy.clickUntilVisible(`button:contains("${button}")`, 'dialog[open]')
	return cy.get('dialog[open] form.fmdb-form').should('be.visible')
}

describe('Forms - 64 Requests about a property', () => {
	before('Create a property held by an agency with an agent, and one held by an agency without', () => {
		cy.login()
		createContentFolder(`${sitePath}/contents`, 'property-requests')
		createRealtor(folder, { name: 'ada', firstName: 'Ada', lastName: 'Host' }).then(({ uuid }) => {
			uploadImage(`${sitePath}/files`, 'property-requests.jpg').then((imageUuid) => {
				createAgency(folder, { name: 'staffed', agencyName: 'Staffed', imageUuid, realtorUuids: [uuid] }).then(
					() =>
						createEstate(`${folder}/staffed`, {
							name: 'villa',
							title: 'Test Villa',
							imageUuids: [imageUuid],
						}),
				)
				createAgency(folder, { name: 'unstaffed', agencyName: 'Unstaffed Agency', imageUuid }).then(() =>
					createEstate(`${folder}/unstaffed`, { name: 'loft', title: 'Test Loft', imageUuids: [imageUuid] }),
				)
			})
		})
		createSharedForm(sitePath, 'viewingForm')
		createSharedForm(sitePath, 'contactForm')
		publishAndWaitJobEnding(sitePath, ['en'])
		cy.logout()
	})

	it('shows an agent of the agency that holds the property', () => {
		cy.visit(`${withAgent}.html`)
		cy.get('aside').contains('a', 'Ada Host').should('have.attr', 'href').and('include', '/property-requests/ada')
	})

	it('shows the agent that editors chose on the property', () => {
		cy.login()
		createRealtor(folder, { name: 'zoe', firstName: 'Zoe', lastName: 'Chosen' }).then(({ uuid }) => {
			cy.apollo({
				mutation: gql`
					mutation ($path: String!, $agency: String!, $uuid: String!) {
						jcr {
							estate: mutateNode(pathOrId: $path) {
								mutateProperty(name: "realtor") {
									setValue(value: $uuid, type: WEAKREFERENCE)
								}
							}
							agency: mutateNode(pathOrId: $agency) {
								mutateProperty(name: "realtors") {
									addValue(value: $uuid, type: WEAKREFERENCE)
								}
							}
						}
					}
				`,
				variables: { path: withAgent, agency: `${folder}/staffed`, uuid },
			})
		})
		publishAndWaitJobEnding(sitePath, ['en'])
		cy.logout()

		cy.visit(`${withAgent}.html`)
		cy.get('aside').should('contain.text', 'Zoe Chosen')
	})

	it('shows the agency when it has no agent', () => {
		cy.visit(`${withoutAgent}.html`)
		cy.get('aside').contains('a', 'Unstaffed Agency').should('have.attr', 'href').and('include', '/unstaffed')
	})

	it('keeps the viewing button in sight on a phone, from the top of the page to the end', () => {
		cy.viewport('iphone-x')
		cy.visit(`${withAgent}.html`)
		const inSight = () =>
			cy.contains('button', 'Request a viewing').should(($button) => {
				const { top, bottom } = $button[0].getBoundingClientRect()
				const { innerHeight } = $button[0].ownerDocument.defaultView as Window
				expect(top).to.be.at.least(0)
				expect(bottom).to.be.at.most(innerHeight)
			})
		inSight()
		cy.get('aside').scrollIntoView()
		inSight()
	})

	it('saves which property the viewing is for, with no console errors', () => {
		cy.intercept('POST', '**/form-submit*').as('submission')
		cy.visitAndCaptureConsole(`${withAgent}.html`)
		openForm('Request a viewing')
		cy.get('dialog[open] [name="email"]').type('buyer@example.com')
		cy.get('dialog[open] button[type="submit"]').click()

		cy.wait('@submission').its('response.statusCode').should('equal', 200)
		cy.get('dialog[open] .fmdb-message-success').should('be.visible')
		cy.assertNoConsoleErrors()

		cy.login()
		getSubmittedValues(sitePath, 'property').should((values) => {
			expect(values.join()).to.include('Test Villa').and.to.include('/staffed/villa')
		})
		getSubmittedValues(sitePath, 'contactFor').should('include', 'Zoe Chosen')
		cy.logout()
	})

	it('fills the question form for the same property', () => {
		cy.visit(`${withAgent}.html`)
		openForm('Ask a question')
		cy.get('dialog[open] [name="property"]').invoke('val').should('include', 'Test Villa')
	})
})

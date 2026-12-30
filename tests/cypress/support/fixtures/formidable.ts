/**
 * Builders for the forms of Formidable, the module Luxe depends on for every
 * form that a visitor submits.
 */
import { addNode } from '@jahia/cypress'

export interface FormidableFormInput {
	name: string
	title: string
}

/** Create a form with one required "Full name" field, whose submissions are saved in Jahia. */
export const createFormidableForm = (parentPath: string, { name, title }: FormidableFormInput): Cypress.Chainable =>
	addNode({
		parentPathOrId: parentPath,
		name,
		primaryNodeType: 'fmdb:form',
		properties: [{ name: 'jcr:title', value: title, language: 'en' }],
		children: [
			{
				name: 'fields',
				primaryNodeType: 'fmdb:fieldList',
				children: [
					{
						name: 'fullName',
						primaryNodeType: 'fmdb:inputText',
						properties: [
							{ name: 'jcr:title', value: 'Full name', language: 'en' },
							{ name: 'required', value: 'true' },
						],
					},
				],
			},
			{
				name: 'actions',
				primaryNodeType: 'fmdb:actionList',
				children: [{ name: 'save', primaryNodeType: 'fmdb:save2jcrAction' }],
			},
		],
	}).then((result) => {
		// Fail loudly: cy.apollo does not fail on GraphQL errors
		expect(result?.errors, `GraphQL errors creating ${parentPath}/${name}`).to.equal(undefined)
	})

/** Yield whether editors of a site can create Formidable forms there. */
export const canCreateFormidableForm = (siteKey: string): Cypress.Chainable<boolean> =>
	cy
		.request({
			method: 'POST',
			url: '/modules/graphql',
			headers: { Referer: String(Cypress.config('baseUrl')) },
			body: {
				query: `query ($siteKey: String!) {
					jcr { nodeTypes(filter: { siteKey: $siteKey, includeTypes: ["fmdb:form"] }) { nodes { name } } }
				}`,
				variables: { siteKey },
			},
		})
		.then(({ body }) => body.data.jcr.nodeTypes.nodes.length > 0)

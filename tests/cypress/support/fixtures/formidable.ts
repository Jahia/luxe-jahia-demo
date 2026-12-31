/**
 * Builders for the forms of Formidable, the module Luxe depends on for every
 * form that a visitor submits.
 */
import { addNode } from '@jahia/cypress'

export interface FormidableFormInput {
	name: string
	title: string
}

/** The areas of the home page that hold a form shown on many pages. */
export type SharedFormArea = 'contactForm' | 'viewingForm'

/**
 * Create a form with a required email, and put it in an area of the home page:
 * agent, agency and property pages read it from there.
 */
export const createSharedForm = (sitePath: string, area: SharedFormArea): void => {
	addNode({
		parentPathOrId: `${sitePath}/contents`,
		name: `shared-${area}`,
		primaryNodeType: 'fmdb:form',
		properties: [{ name: 'jcr:title', value: area, language: 'en' }],
		children: [
			{
				name: 'fields',
				primaryNodeType: 'fmdb:fieldList',
				children: [
					{
						name: 'email',
						primaryNodeType: 'fmdb:inputEmail',
						properties: [
							{ name: 'jcr:title', value: 'Email', language: 'en' },
							{ name: 'required', value: 'true' },
						],
					},
					{ name: 'contactFor', primaryNodeType: 'fmdb:inputHidden' },
					{ name: 'property', primaryNodeType: 'fmdb:inputHidden' },
				],
			},
			{
				name: 'actions',
				primaryNodeType: 'fmdb:actionList',
				children: [{ name: 'save', primaryNodeType: 'fmdb:save2jcrAction' }],
			},
		],
	}).then((result) => {
		expect(result?.errors, `GraphQL errors creating the form of ${area}`).to.equal(undefined)
		addNode({
			parentPathOrId: `${sitePath}/home`,
			name: area,
			primaryNodeType: 'jnt:contentList',
			children: [
				{
					name: 'form',
					primaryNodeType: 'fmdb:formReference',
					properties: [{ name: 'j:node', value: result.data.jcr.addNode.uuid, type: 'WEAKREFERENCE' }],
				},
			],
		})
	})
}

/** Yield the values of one field in every saved submission of a site. */
export const getSubmittedValues = (sitePath: string, field: string): Cypress.Chainable<string[]> =>
	cy
		.request({
			method: 'POST',
			url: '/modules/graphql',
			headers: { Referer: String(Cypress.config('baseUrl')) },
			body: {
				query: `query ($query: String!, $field: String!) {
					jcr(workspace: LIVE) { nodesByQuery(query: $query) { nodes { property(name: $field) { value } } } }
				}`,
				variables: {
					query: `SELECT * FROM [fmdb:submissionData] WHERE ISDESCENDANTNODE('${sitePath}/formidable-results')`,
					field,
				},
			},
		})
		.then(({ body }) =>
			body.data.jcr.nodesByQuery.nodes
				.map(({ property }: { property: { value: string } | null }) => property?.value)
				.filter(Boolean),
		)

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

import { publishAndWaitJobEnding } from '@jahia/cypress'
import { GENERIC_SITE_KEY } from '../../support/constants'
import { addSimplePage } from '../../support/test-helpers'
import { canCreateFormidableForm, createFormidableForm } from '../../support/fixtures'

const sitePath = `/sites/${GENERIC_SITE_KEY}`
const pageName = 'formidable-page'
const formName = 'formidable-form'

describe('Forms - 62 Formidable', () => {
	before('Create a page with a Formidable form', () => {
		cy.login()

		addSimplePage(`${sitePath}/home`, pageName, 'Formidable', 'en', 'centered', [
			{ name: 'main', primaryNodeType: 'jnt:contentList' },
		]).then(() => {
			createFormidableForm(`${sitePath}/home/${pageName}/main`, {
				name: formName,
				title: 'Request a viewing',
			})
		})

		publishAndWaitJobEnding(sitePath, ['en'])
		cy.logout()
	})

	it('lets editors create forms on a site that uses the Luxe template set', () => {
		cy.login()
		canCreateFormidableForm(GENERIC_SITE_KEY).should('equal', true)
		cy.logout()
	})

	it('lets a visitor submit a form placed on a Luxe page', () => {
		cy.intercept('POST', '**/form-submit*').as('submission')
		cy.visit(`${sitePath}/home/${pageName}.html`)

		cy.get('form.fmdb-form').should('be.visible')
		cy.get('form.fmdb-form [name="fullName"]').type('Jane Doe')
		cy.get('form.fmdb-form button[type="submit"]').click()

		cy.wait('@submission').its('response.statusCode').should('equal', 200)
		cy.get('.fmdb-message-success').should('be.visible')
	})
})

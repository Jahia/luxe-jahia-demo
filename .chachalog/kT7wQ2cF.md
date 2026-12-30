---
luxe-jahia-demo: minor
---

The contact form on agent and agency pages, and on the Sell page of the demo site, is now a Formidable form that editors can change. (#518)

On an existing site, the contact button of agent and agency pages is hidden until you add a form. In Page Builder, open an agent page and add a Formidable form, or a reference to one, in the contact section: every agent and agency page then shows it. To save who a request is for, give the form a hidden field with the system name `contactFor`.

The "Contact Form" content type (`luxe:contactForm`) still works where it is already used, but editors can no longer add a new one.

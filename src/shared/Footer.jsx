
function Footer() {
	const currentYear = new Date().getFullYear()
	return (
		<div>© {currentYear} My E-commerce Store. All rights reserved.</div>
	)
}

export default Footer
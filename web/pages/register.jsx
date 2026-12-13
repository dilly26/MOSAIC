import { AccountCard, PublicPage } from "../components/public-page.jsx";

export default function Register() {
	return (
		<PublicPage active="register">
			<div className="auth-layout">
				<AccountCard register />
			</div>
		</PublicPage>
	);
}

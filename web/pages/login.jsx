import { AccountCard, PublicPage } from "../components/public-page.jsx";

export default function Login() {
	return (
		<PublicPage active="login">
			<div className="auth-layout">
				<AccountCard />
			</div>
		</PublicPage>
	);
}

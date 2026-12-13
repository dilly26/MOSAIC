import Head from "next/head";
import Script from "next/script";

const useCases =
	"Plan a trip with friends, share household bills, or collect dues for a club. Give everyone one place to check the goal, the split and payment history.";

export function PublicPage({ active, children, animated = false }) {
	return (
		<>
			<Head>
				<title>MOSAIC · Shared money</title>
				<meta
					name="description"
					content="Save together, split expenses and follow group payment history."
				/>
				<meta name="viewport" content="width=device-width, initial-scale=1" />
			</Head>
			<header className="public-header">
				<a className="brand" href="/">
					<img src="/mark.svg" alt="" />
					MOSAIC
				</a>
				<nav className="account-nav" aria-label="Explore and account">
					<a
						href="/how-it-works"
						aria-current={active === "guide" ? "page" : undefined}
					>
						How it works
					</a>
					<a
						href="/login"
						aria-current={active === "login" ? "page" : undefined}
					>
						Log in
					</a>
					<a
						className="signup-link"
						href="/register"
						aria-current={active === "register" ? "page" : undefined}
					>
						Sign up
					</a>
				</nav>
			</header>
			<main className="public-main">{children}</main>
			<footer className="public-footer">
				<p className="use-cases">{useCases}</p>
				<strong className="footer-brand">MOSAIC</strong>
				<p>Money works better together.</p>
				<small suppressHydrationWarning>
					© {new Date().getUTCFullYear()} MOSAIC
				</small>
			</footer>
			{animated && (
				<Script src="/app.js" type="module" strategy="afterInteractive" />
			)}
		</>
	);
}

export function AccountCard({ register = false }) {
	return (
		<section className="account-card" aria-labelledby="account-heading">
			<h1 id="account-heading">
				{register ? "Create your account" : "Welcome back"}
			</h1>
			<form method="post" action={register ? "/register" : "/login"}>
				<input
					type="hidden"
					name="action"
					value={register ? "register" : "login"}
				/>
				<label>
					Username
					<input name="name" required autoComplete="username" />
				</label>
				<label>
					Password · 12 or more characters
					<input
						name="password"
						type="password"
						required
						minLength={12}
						maxLength={128}
						autoComplete={register ? "new-password" : "current-password"}
					/>
				</label>
				<button type="submit">{register ? "Create account" : "Sign in"}</button>
			</form>
			<p>
				{register ? (
					<>
						Already have an account? <a href="/login">Log in</a>
					</>
				) : (
					<>
						New to MOSAIC? <a href="/register">Create an account</a>
					</>
				)}
			</p>
		</section>
	);
}

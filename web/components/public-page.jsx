import Head from "next/head";
import Script from "next/script";
import { passwordHelp, passwordPattern } from "../../src/lib/password.ts";
import { createContext, useContext, useEffect, useState } from "react";

const WorkspaceOrigin = createContext("");

export function WorkspaceLink({ href, ...props }) {
	const origin = useContext(WorkspaceOrigin);
	return <a href={origin + href} {...props} />;
}

export function PublicPage({ active, children, animated = false }) {
	const [origin, setOrigin] = useState("");
	useEffect(() => {
		// Only the local, temporary preview shares a separate saved workspace.
		if (window.location.origin === "http://localhost:3001") {
			setOrigin("http://127.0.0.1:3003");
		}
	}, []);
	return (
		<WorkspaceOrigin.Provider value={origin}>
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
					<WorkspaceLink
						href="/login"
						aria-current={active === "login" ? "page" : undefined}
					>
						Log in
					</WorkspaceLink>
					<WorkspaceLink
						className="signup-link"
						href="/register"
						aria-current={active === "register" ? "page" : undefined}
					>
						Sign up
					</WorkspaceLink>
				</nav>
			</header>
			<main className="public-main">{children}</main>
			<footer className="public-footer">
				<small suppressHydrationWarning>
					© {new Date().getUTCFullYear()} MOSAIC
				</small>
			</footer>
			{animated && (
				<Script src="/app.js" type="module" strategy="afterInteractive" />
			)}
		</WorkspaceOrigin.Provider>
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
					<input
						name="name"
						placeholder={register ? "Min 3" : undefined}
						required
						autoComplete="username"
						autoCapitalize="none"
						spellCheck={false}
						minLength={3}
						maxLength={30}
						pattern="[A-Za-z][A-Za-z0-9_]{2,29}"
						aria-describedby={register ? "username-error" : undefined}
					/>
					{register && (
						<span className="field-error" id="username-error">
							Start with a letter. Use 3–30 letters, numbers or underscores.
						</span>
					)}
				</label>
				<label>
					Password
					<input
						name="password"
						type="password"
						required
						minLength={12}
						maxLength={128}
						pattern={register ? passwordPattern : undefined}
						aria-describedby={register ? "password-help" : undefined}
						autoComplete={register ? "new-password" : "current-password"}
					/>
					{register && (
						<span className="field-error" id="password-help" aria-live="polite">
							{passwordHelp}
						</span>
					)}
				</label>
				<button type="submit">{register ? "Create account" : "Log in"}</button>
			</form>
			{!register && (
				<p>
					<WorkspaceLink href="/recover">Forgot password?</WorkspaceLink>
				</p>
			)}
			<p>
				{register ? (
					<>
						Already have an account?{" "}
						<WorkspaceLink href="/login">Log in</WorkspaceLink>
					</>
				) : (
					<>
						New to MOSAIC?{" "}
						<WorkspaceLink href="/register">Create an account</WorkspaceLink>
					</>
				)}
			</p>
		</section>
	);
}

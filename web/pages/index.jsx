import { PublicPage, WorkspaceLink } from "../components/public-page.jsx";

export default function Homepage() {
	return (
		<PublicPage animated>
			<section className="mosaic-intro" aria-labelledby="welcome-heading">
				<div className="intro-copy">
					<p className="intro-slogan">Money works better together.</p>
					<h1 id="welcome-heading">
						Save for a goal, <span>split a bill</span> and{" "}
						<span>track payments.</span>
					</h1>
					<div className="intro-actions">
						<WorkspaceLink className="intro-primary" href="/register">
							Create an account
						</WorkspaceLink>
						<a className="intro-secondary" href="/how-it-works">
							See how it works
						</a>
					</div>
				</div>
				<div className="intro-visual">
					<div className="burst-stage">
						<div className="burst-halo" aria-hidden="true"></div>
						<div className="art" aria-hidden="true" data-progress="">
							<img src="/mark.svg" alt="" />
						</div>
					</div>
				</div>
			</section>
		</PublicPage>
	);
}

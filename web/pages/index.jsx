import { PublicPage } from "../components/public-page.jsx";

export default function Homepage() {
	return (
		<PublicPage animated>
			<section className="mosaic-intro" aria-labelledby="welcome-heading">
				<div className="intro-copy">
					<p className="intro-slogan">Money works better together.</p>
					<h1 id="welcome-heading">
						Save for a goal, <span>split a bill</span> and{" "}
						<span>see who paid.</span>
					</h1>
					<div className="intro-actions">
						<a className="intro-primary" href="/register">
							Create an account
						</a>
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
					<button
						className="motion-toggle"
						type="button"
						hidden
						aria-pressed="false"
					>
						Pause animation
					</button>
				</div>
			</section>
		</PublicPage>
	);
}

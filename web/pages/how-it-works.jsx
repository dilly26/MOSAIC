import {
	ArrowRight,
	HandCoins,
	History,
	Receipt,
	Target,
	Users,
	Wallet,
} from "lucide";
import styles from "../components/Guide.module.css";
import { PublicPage, WorkspaceLink } from "../components/public-page.jsx";

const steps = [
	{
		tab: "Overview",
		icon: Target,
		title: "Set a shared goal",
		text: "Set a target and track how much your group still needs.",
		action: "View group progress",
	},
	{
		tab: "Settings",
		icon: Users,
		title: "Invite your group",
		text: "Share a one-time code and choose what each member can do.",
		action: "Open group settings",
	},
	{
		tab: "Contributions",
		icon: HandCoins,
		title: "Collect contributions",
		text: "Report a payment. The owner or a treasurer reviews it before it counts toward the goal.",
		action: "Open contributions",
	},
	{
		tab: "Expenses",
		icon: Receipt,
		title: "Split an expense",
		text: "Split a bill equally, by amount or by percentage. Check each person’s share.",
		action: "View expenses and balances",
	},
	{
		tab: "Activity",
		icon: History,
		title: "Review payments",
		text: "Find, print or download your group’s payment and expense history.",
		action: "Review activity",
	},
	{
		tab: "Treasury",
		icon: Wallet,
		title: "Check the treasury",
		text: "View your group’s wallet balance, recent transactions and estimated value in US dollars.",
		action: "View the treasury",
	},
];

function Icon({ paths }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			{paths.map(([Shape, attrs]) => (
				<Shape key={JSON.stringify(attrs)} {...attrs} />
			))}
		</svg>
	);
}

export default function HowItWorks() {
	return (
		<PublicPage active="guide">
			<section className={`tour-intro ${styles.intro}`}>
				<h1>How it works</h1>
				<p>Start a group or join one with an invitation code.</p>
			</section>
			<div className="tour-steps">
				{steps.map(({ tab, icon, title, text, action }) => (
					<section key={tab} className={styles.task}>
						<h2>
							<span>
								<Icon paths={icon} />
							</span>
							{title}
						</h2>
						<p>{text}</p>
						<WorkspaceLink href={`/workspace?tab=${tab}`}>
							{action}
							<Icon paths={ArrowRight} />
						</WorkspaceLink>
					</section>
				))}
			</div>
			<section className={styles.solana}>
				<h2>What is Solana for?</h2>
				<p>
					Solana is a payment network. The owner can add a public wallet
					address in Settings so the group can view its balance. MOSAIC
					can’t spend those funds.
				</p>
				<p>
					The owner or a treasurer can create a test request in Contributions.
					Switch your wallet to <strong>devnet</strong>, Solana’s test network,
					before scanning the QR code. Check the amount and recipient before
					you pay. Test payments don’t count toward your goal.
				</p>
				<WorkspaceLink href="/workspace?tab=Contributions#devnet">
					Try a test payment
					<Icon paths={ArrowRight} />
				</WorkspaceLink>
			</section>
			<div className="tour-actions">
				<WorkspaceLink className="intro-primary" href="/register">
					Create an account
				</WorkspaceLink>
				<WorkspaceLink href="/login">Log in to your groups</WorkspaceLink>
			</div>
		</PublicPage>
	);
}

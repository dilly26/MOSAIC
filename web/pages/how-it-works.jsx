import { useEffect, useState } from "react";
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
import { PublicPage } from "../components/public-page.jsx";

const steps = [
	{
		tab: "Overview",
		icon: Target,
		title: "Set a shared goal",
		text: "Choose a currency, target and date. See how much your group has received and how much remains.",
		action: "View group progress",
	},
	{
		tab: "Settings",
		icon: Users,
		title: "Invite your group",
		text: "Group owners can share a one-time invitation code and choose who can view records, add expenses or approve payments.",
		action: "Open group settings",
	},
	{
		tab: "Contributions",
		icon: HandCoins,
		title: "Collect contributions",
		text: "Request money or report a cash or bank payment. A different person with approval access checks the payment before it counts toward the goal.",
		action: "Open contributions",
	},
	{
		tab: "Expenses",
		icon: Receipt,
		title: "Split an expense",
		text: "Add a bill you paid and attach a receipt. Split it equally, by amount or by percentage, then see who owes whom.",
		action: "View expenses and balances",
	},
	{
		tab: "Activity",
		icon: History,
		title: "Review the record",
		text: "Trace contributions, approvals, expenses and settlements. Print your group’s ledger or download a CSV.",
		action: "Review activity",
	},
	{
		tab: "Treasury",
		icon: Wallet,
		title: "Check the treasury",
		text: "Follow SOL and USDC balances and recent activity for a public Solana mainnet address. CoinGecko prices show estimated values in US dollars.",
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
	const [origin, setOrigin] = useState("");
	useEffect(() => {
		// A local preview can share the static guide with a separate persistent workspace.
		if (
			location.hostname === "localhost" &&
			location.port === "3001" &&
			process.env.NEXT_PUBLIC_WORKSPACE_ORIGIN === "http://127.0.0.1:3002"
		) {
			setOrigin(process.env.NEXT_PUBLIC_WORKSPACE_ORIGIN);
		}
	}, []);

	return (
		<PublicPage active="guide">
			<section className={`tour-intro ${styles.intro}`}>
				<h1>How your group manages money</h1>
				{origin && (
					<p>
						These tasks open the saved workspace. Preview records stay here.
					</p>
				)}
				<p>
					Choose a task to open it in your private workspace. You can start a
					group or join one with an invitation code.
				</p>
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
						<a href={`${origin}/workspace?tab=${tab}`}>
							{action}
							<Icon paths={ArrowRight} />
						</a>
					</section>
				))}
			</div>
			<section className={styles.solana}>
				<h2>When do I need a Solana wallet?</h2>
				<p>
					Everyday expenses and savings goals work without a wallet. To monitor
					real funds, the owner adds a public address in Settings. The treasury
					is read-only.
				</p>
				<p>
					To try a SOL payment, switch your wallet to <strong>devnet</strong>,
					the test network. Check the recipient and amount before approving.
					MOSAIC checks the transfer on Solana before confirming it. Test
					payments stay separate from your goal.
				</p>
				<a href={origin + "/workspace?tab=Contributions"}>
					Try a devnet payment
					<Icon paths={ArrowRight} />
				</a>
			</section>
			<div className="tour-actions">
				<a className="intro-primary" href={origin + "/register"}>
					Create an account
				</a>
				<a href={origin + "/login"}>Log in to your groups</a>
			</div>
		</PublicPage>
	);
}

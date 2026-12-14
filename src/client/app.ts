import {
	createIcons,
	Users,
	ArrowRight,
	LayoutGrid,
	HandCoins,
	Receipt,
	Wallet,
	History,
	Settings,
	Download,
	ScanLine,
} from "lucide";
import { getBase58Decoder } from "@solana/kit";
import { getWallets } from "@wallet-standard/app";
createIcons({
	icons: {
		Users,
		ArrowRight,
		LayoutGrid,
		HandCoins,
		Receipt,
		Wallet,
		History,
		Settings,
		Download,
		ScanLine,
	},
});
document
	.querySelector("#print")
	?.addEventListener("click", () => window.print());
import { setupSplitPreview } from "./split-preview.ts";
setupSplitPreview();
for (const button of document.querySelectorAll<HTMLButtonElement>(
	"[data-scan]",
)) {
	button.addEventListener("click", async () => {
		button.disabled = true;
		try {
			const scanner: typeof import("./scanner.js") = await import(
				new URL("/scanner.js", location.origin).href
			);
			scanner.openScanner(button);
		} catch {
			button.textContent = "Scanner unavailable. Retry";
		} finally {
			button.disabled = false;
		}
	});
}
if (location.hash === "#devnet") {
	window.history.replaceState(null, "", location.pathname + location.search);
	const recipient = document.querySelector<HTMLInputElement>(
		'form input[name="recipient"]',
	);
	const panel = recipient?.closest("details");
	if (panel && recipient) {
		panel.open = true;
		recipient.focus({ preventScroll: true });
		panel.scrollIntoView({ block: "center" });
	}
}
for (const form of document.forms)
	form.addEventListener("submit", () => {
		const button = form.querySelector<HTMLButtonElement>(
			'button:not([type="button"])',
		);
		if (button) {
			button.disabled = true;
			button.textContent = "Working…";
		}
	});
window.addEventListener("pageshow", (e) => {
	if (e.persisted) location.reload();
});
const art = document.querySelector<HTMLElement>(".art");
if (art) {
	const observer = new IntersectionObserver(([entry]) => {
		art.classList.toggle("visible", entry.isIntersecting);
		if (entry.isIntersecting && !art.dataset.active) {
			art.dataset.active = "yes";
			import("./tiles.js").then((m) => m.draw(art)).catch(() => {});
		}
	});
	observer.observe(art);
}
const box = document.querySelector<HTMLElement>("#wallet");
for (const pay of document.querySelectorAll<HTMLButtonElement>(
	"[data-expiry]",
)) {
	const transfer = pay.closest<HTMLElement>("[data-transfer]");
	if (!transfer) continue;
	function expire() {
		const remaining = Number(pay.dataset.expiry) - Date.now();
		if (remaining > 0) {
			setTimeout(expire, Math.min(remaining, 2147483647));
			return;
		}
		if (!transfer) return;
		transfer.hidden = true;
		if (!document.querySelector("[data-transfer]:not([hidden])"))
			document.querySelector('[data-scan="payment"]')?.remove();
		if (transfer.previousElementSibling)
			transfer.previousElementSibling.textContent =
				"Expired. Check any payment already sent.";
	}
	expire();
}
if (box) {
	const api = getWallets();
	let unsubscribe: (() => void) | undefined;
	let revision = 0;
	const payments = document.querySelectorAll<HTMLButtonElement>("[data-pay]");
	function clearPayments() {
		revision++;
		for (const button of payments) {
			button.hidden = true;
			button.onclick = null;
			if (!button.disabled && button.nextElementSibling)
				button.nextElementSibling.textContent = "";
		}
	}
	function render() {
		if (!box) return;
		unsubscribe?.();
		unsubscribe = undefined;
		clearPayments();
		box.replaceChildren();
		for (const wallet of api.get()) {
			const features = wallet.features as Record<
				string,
				{
					signAndSendTransaction?: (input: {
						account: unknown;
						chain: string;
						transaction: Uint8Array;
					}) => Promise<{ signature: Uint8Array }[]>;
					connect?: () => Promise<unknown>;
					disconnect?: () => Promise<void>;
					on?: (event: string, callback: () => void) => () => void;
				}
			>;
			if (
				!features["standard:connect"]?.connect ||
				!wallet.chains.includes("solana:devnet")
			)
				continue;
			const btn = document.createElement("button");
			btn.textContent = "Connect " + wallet.name;
			const status = document.createElement("p");
			status.setAttribute("role", "status");
			btn.onclick = async () => {
				if (!box || btn.disabled) return;
				for (const choice of box.querySelectorAll("button"))
					choice.disabled = true;
				try {
					if (btn.dataset.connected) {
						clearPayments();
						await features["standard:disconnect"]?.disconnect?.();
						render();
						return;
					}
					await features["standard:connect"].connect?.();
					if (!btn.isConnected) return;
					btn.dataset.connected = "yes";
					btn.textContent = `Disconnect ${wallet.name}`;
					btn.disabled = false;
					for (const choice of box.querySelectorAll("button"))
						choice.hidden = choice !== btn;
					async function update() {
						if (!btn.isConnected) return;
						clearPayments();
						const version = revision;
						const account = wallet.accounts.find(
							(a) =>
								a.chains.includes("solana:devnet") &&
								a.features.includes("solana:signAndSendTransaction"),
						);
						const signer = features["solana:signAndSendTransaction"];
						if (!account || !signer?.signAndSendTransaction) {
							status.textContent =
								"No account can send on devnet. Switch accounts or scan the payment code.";
							return;
						}
						const sign = signer.signAndSendTransaction.bind(signer);
						for (const button of payments) {
							const note = button.nextElementSibling;
							if (!note || button.disabled) continue;
							if (account.address === button.dataset.recipient) {
								note.textContent =
									"This is the receiving account. Choose another account to pay.";
								continue;
							}
							note.textContent = "";
							button.hidden = false;
							button.onclick = async () => {
								const input = button
									.closest("section")
									?.querySelector<HTMLInputElement>("input[name=signature]");
								if (!input || version !== revision) return;
								if (Date.now() >= Number(button.dataset.expiry)) {
									button.hidden = true;
									note.textContent = "Request expired. Do not send.";
									return;
								}
								button.disabled = true;
								note.textContent =
									"Check the amount and recipient in your devnet wallet.";
								try {
									const response = await fetch(
										location.pathname.replace(/Contributions$/, "prepare/") +
											button.dataset.pay +
											"/" +
											encodeURIComponent(account.address),
									);
									if (!response.ok) throw Error();
									const transaction = new Uint8Array(
										await response.arrayBuffer(),
									);
									if (
										version !== revision ||
										Date.now() >= Number(button.dataset.expiry)
									) {
										button.disabled = false;
										note.textContent =
											"Account changed or request expired. Refresh before paying.";
										return;
									}
									const [result] = await sign({
										account,
										chain: "solana:devnet",
										transaction,
									});
									if (result?.signature?.length !== 64) throw Error();
									input.value = getBase58Decoder().decode(result.signature);
									note.textContent =
										"Wait for confirmation in your wallet, then choose Check payment.";
								} catch {
									note.textContent =
										"Could not confirm submission. Check wallet activity before trying again.";
									button.disabled = false;
								}
							};
						}
						const label = `${account.address.slice(0, 4)}…${account.address.slice(-4)}`;
						status.textContent = label;
						let balance = "Balance unavailable";
						try {
							const res = await fetch(
								`/balance/${encodeURIComponent(account.address)}`,
							);
							if (res.ok) balance = await res.text();
						} catch {
							// Keep the unavailable label when the network is offline.
						}
						if (version === revision)
							status.textContent = `${label} · ${balance}`;
					}
					unsubscribe?.();
					unsubscribe = features["standard:events"]?.on?.("change", update);
					await update();
				} catch {
					clearPayments();
					for (const choice of box.querySelectorAll("button"))
						choice.disabled = false;
					status.textContent = "Wallet unavailable or request cancelled.";
				}
			};
			box.append(btn, status);
		}
		if (!box.childElementCount)
			box.textContent =
				"No compatible devnet wallet found. You can still scan a payment code.";
	}
	api.on("register", render);
	api.on("unregister", render);
	render();
}

for (const chart of document.querySelectorAll(".trend")) {
	const slider = chart.querySelector("input"),
		line = chart.querySelector("polyline"),
		dot = chart.querySelector("circle"),
		output = chart.querySelector("output");
	if (slider && line && dot && output) {
		const labels: string[] = JSON.parse(slider.dataset.ticks || "[]");
		slider.oninput = () => {
			const index = slider.valueAsNumber;
			const point = line.points.getItem(index);
			dot.setAttribute("cx", String(point.x));
			dot.setAttribute("cy", String(point.y));
			output.value = labels[index];
			slider.setAttribute("aria-valuetext", output.value);
		};
	}
}

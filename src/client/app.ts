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
	},
});
document
	.querySelector("#print")
	?.addEventListener("click", () => window.print());
const split = document.querySelector<HTMLSelectElement>("select[name=mode]");
function shares() {
	for (const input of document.querySelectorAll<HTMLInputElement>(
		"[data-share]",
	))
		if (input.parentElement)
			input.parentElement.hidden = split?.value === "equal";
}
split?.addEventListener("change", shares);
shares();
for (const form of document.forms)
	form.addEventListener("submit", () => {
		const button = form.querySelector("button");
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
			import("./tiles.js")
				.then((m) => {
					m.draw(art);
					const button =
						document.querySelector<HTMLButtonElement>(".motion-toggle");
					if (!button || !art.querySelector(".world")) return;
					button.hidden = false;
					const preference = matchMedia("(prefers-reduced-motion: reduce)");
					button.hidden = preference.matches;
					preference.addEventListener("change", () => {
						button.hidden = preference.matches;
					});
					button.addEventListener("click", () => {
						const paused = art.classList.toggle("paused");
						button.setAttribute("aria-pressed", String(paused));
						button.textContent = paused ? "Play animation" : "Pause animation";
					});
				})
				.catch(() => {});
		}
	});
	observer.observe(art);
}
const box = document.querySelector<HTMLElement>("#wallet");
if (box) {
	const api = getWallets();
	let unsubscribe: (() => void) | undefined;
	function render() {
		if (!box) return;
		for (const button of document.querySelectorAll<HTMLButtonElement>(
			"[data-pay]",
		))
			button.hidden = true;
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
			btn.onclick = async () => {
				try {
					if (btn.dataset.connected) {
						await features["standard:disconnect"]?.disconnect?.();
						unsubscribe?.();
						render();
						return;
					}
					await features["standard:connect"].connect?.();
					btn.dataset.connected = "yes";
					btn.textContent = "Disconnect";
					async function update() {
						const account = wallet.accounts.find((a) =>
							a.chains.includes("solana:devnet"),
						);
						for (const button of document.querySelectorAll<HTMLButtonElement>(
							"[data-pay]",
						)) {
							const sign =
								features["solana:signAndSendTransaction"]
									?.signAndSendTransaction;
							button.hidden =
								!account ||
								!sign ||
								!account.features.includes("solana:signAndSendTransaction");
							if (account && sign)
								button.onclick = async () => {
									const note = button.nextElementSibling;
									const input = button
										.closest("section")
										?.querySelector<HTMLInputElement>("input[name=signature]");
									if (!note || !input) return;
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
										const [result] = await sign({
											account,
											chain: "solana:devnet",
											transaction: new Uint8Array(await response.arrayBuffer()),
										});
										input.value = getBase58Decoder().decode(result.signature);
										note.textContent =
											"Sent for processing. Wait for finality, then choose Check payment.";
									} catch {
										note.textContent =
											"Could not confirm submission. Check wallet activity before trying again.";
										button.disabled = false;
									}
								};
						}
						if (!account) {
							status.textContent = "No devnet account.";
							return;
						}
						status.textContent = account.address;
						try {
							const res = await fetch(
								"/balance/" + encodeURIComponent(account.address),
							);
							const text = res.ok ? await res.text() : "Balance unavailable";
							if (status.textContent === account.address)
								status.textContent += " · " + text;
						} catch {
							status.textContent += " · Balance unavailable";
						}
					}
					unsubscribe?.();
					unsubscribe = features["standard:events"]?.on?.("change", update);
					await update();
				} catch {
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
